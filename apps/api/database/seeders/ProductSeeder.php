<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'category' => 'especial',
                'name' => 'Cerrado Mineiro 86+',
                'slug' => 'cerrado-mineiro-86',
                'origin' => 'Patrocínio, MG',
                'roast' => 'medium',
                'process' => 'natural',
                'tasting_notes' => 'chocolate, caramelo, nozes',
                'price_cents' => 4290,
                'stock' => 42,
                'featured' => true,
                'description' => 'Café de altitude com doçura alta e corpo aveludado. Ideal para espresso e moka.',
            ],
            [
                'category' => 'especial',
                'name' => 'Chapada Diamantina',
                'slug' => 'chapada-diamantina',
                'origin' => 'Piatã, BA',
                'roast' => 'light',
                'process' => 'lavado',
                'tasting_notes' => 'cítrico, floral, chá preto',
                'price_cents' => 5490,
                'stock' => 18,
                'featured' => true,
                'description' => 'Torra clara para métodos filtrados. Acidez brilhante e finalização limpa.',
            ],
            [
                'category' => 'espresso',
                'name' => 'Blend Casa',
                'slug' => 'blend-casa',
                'origin' => 'Sul de Minas, MG',
                'roast' => 'dark',
                'process' => 'natural',
                'tasting_notes' => 'cacau, açúcar mascavo, especiarias',
                'price_cents' => 3290,
                'stock' => 80,
                'featured' => false,
                'description' => 'O espresso do dia a dia: crema estável, amargor equilibrado e leite que acompanha bem.',
            ],
            [
                'category' => 'filtrado',
                'name' => 'Mogiana Paulista',
                'slug' => 'mogiana-paulista',
                'origin' => 'Franca, SP',
                'roast' => 'medium',
                'process' => 'honey',
                'tasting_notes' => 'mel, laranja, amêndoa',
                'price_cents' => 3890,
                'stock' => 25,
                'featured' => false,
                'description' => 'Processo honey que entrega doçura sem perder clareza. Vai bem em V60 e aeropress.',
            ],
            [
                'category' => 'filtrado',
                'name' => 'Caparaó Natural',
                'slug' => 'caparao-natural',
                'origin' => 'Iúna, ES',
                'roast' => 'light',
                'process' => 'natural',
                'tasting_notes' => 'frutas vermelhas, hibisco, açúcar',
                'price_cents' => 6190,
                'stock' => 12,
                'featured' => true,
                'description' => 'Perfil frutado intenso. Melhor em extrações mais abertas, como Chemex e V60.',
            ],
            [
                'category' => 'acessorios',
                'name' => 'Filtro V60 02 (100 un.)',
                'slug' => 'filtro-v60-02',
                'origin' => null,
                'roast' => 'medium',
                'process' => null,
                'tasting_notes' => null,
                'price_cents' => 2490,
                'stock' => 60,
                'featured' => false,
                'description' => 'Filtros de papel para Hario V60 tamanho 02. Pacote com 100 unidades.',
            ],
        ];

        foreach ($products as $product) {
            $category = Category::query()->where('slug', $product['category'])->firstOrFail();
            unset($product['category']);

            Product::query()->updateOrCreate(
                ['slug' => $product['slug']],
                [...$product, 'category_id' => $category->id]
            );
        }
    }
}
