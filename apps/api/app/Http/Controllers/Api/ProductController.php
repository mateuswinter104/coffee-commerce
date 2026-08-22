<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $products = Product::query()
            ->with('category')
            ->when(
                $this->listOf($request, 'category'),
                fn (Builder $query, array $slugs) => $query->whereHas(
                    'category',
                    fn (Builder $categoryQuery) => $categoryQuery->whereIn('slug', $slugs)
                )
            )
            ->when(
                $this->listOf($request, 'roast'),
                fn (Builder $query, array $roasts) => $query->whereIn('roast', $roasts)
            )
            ->when(
                $this->listOf($request, 'process'),
                fn (Builder $query, array $processes) => $query->whereIn('process', $processes)
            )
            ->when(
                $this->listOf($request, 'origin'),
                fn (Builder $query, array $origins) => $query->whereIn('origin', $origins)
            )
            ->when(
                $request->boolean('featured'),
                fn (Builder $query) => $query->where('featured', true)
            )
            ->when(
                $request->boolean('in_stock'),
                fn (Builder $query) => $query->where('stock', '>', 0)
            )
            ->tap(fn (Builder $query) => $this->applySort($query, $request->string('sort')->toString()))
            ->paginate(12)
            // Sem isso o link da página 2 perde os filtros da página 1.
            ->withQueryString();

        return ProductResource::collection($products);
    }

    /**
     * Valores disponíveis para montar a barra de filtros, com quantos
     * produtos cada um tem.
     *
     * As contagens são do catálogo inteiro, não do resultado filtrado: a
     * ideia é mostrar o que existe na loja, não recalcular a cada clique.
     */
    public function facets(): JsonResponse
    {
        return response()->json([
            'data' => [
                'roasts' => $this->countBy('roast'),
                'processes' => $this->countBy('process'),
                'origins' => $this->countBy('origin'),
                'price' => [
                    'min' => (int) Product::query()->min('price_cents') / 100,
                    'max' => (int) Product::query()->max('price_cents') / 100,
                ],
                'total' => Product::query()->count(),
            ],
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = Product::query()->create($request->validated());

        return ProductResource::make($product->load('category'))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Product $product): ProductResource
    {
        return ProductResource::make($product->load('category'));
    }

    public function update(UpdateProductRequest $request, Product $product): ProductResource
    {
        $product->update($request->validated());

        return ProductResource::make($product->fresh()->load('category'));
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json(null, 204);
    }

    /**
     * Lê um filtro que aceita um valor (`?roast=light`, o formato dos links
     * antigos de categoria) ou vários (`?roast[]=light&roast[]=dark`).
     *
     * Vírgula de propósito não separa nada: origem é texto livre e vem com
     * vírgula dentro ("Franca, SP"), então tratá-la como separador partiria
     * o valor ao meio.
     *
     * @return list<string>
     */
    private function listOf(Request $request, string $key): array
    {
        $values = [];

        foreach (Arr::wrap($request->input($key)) as $item) {
            if (is_string($item) && trim($item) !== '') {
                $values[] = trim($item);
            }
        }

        return array_values(array_unique($values));
    }

    private function applySort(Builder $query, string $sort): void
    {
        match ($sort) {
            'price_asc' => $query->orderBy('price_cents'),
            'price_desc' => $query->orderByDesc('price_cents'),
            'name' => $query->orderBy('name'),
            'recent' => $query->latest(),
            // Padrão da loja: o que a casa quer mostrar primeiro. Ordenar por
            // data deixaria a vitrine à mercê da ordem em que o seeder rodou.
            default => $query->orderByDesc('featured')->latest(),
        };

        // Desempate estável: o seeder cria tudo no mesmo segundo, e sem isso
        // a ordem muda entre requisições.
        $query->orderByDesc('id');
    }

    /**
     * @return list<array{value: string, count: int}>
     */
    private function countBy(string $column): array
    {
        return Product::query()
            ->select($column, DB::raw('count(*) as total'))
            ->whereNotNull($column)
            ->where($column, '!=', '')
            ->groupBy($column)
            ->orderBy($column)
            ->get()
            ->map(fn (Product $row): array => [
                'value' => (string) $row->{$column},
                'count' => (int) $row->total,
            ])
            ->all();
    }
}
