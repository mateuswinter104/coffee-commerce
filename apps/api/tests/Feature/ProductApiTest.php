<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_lists_products(): void
    {
        Product::factory()->count(3)->create();

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_filters_products_by_category_slug(): void
    {
        $espresso = Category::factory()->create(['slug' => 'espresso']);
        $filtrado = Category::factory()->create(['slug' => 'filtrado']);

        Product::factory()->create(['category_id' => $espresso->id, 'name' => 'Blend Casa']);
        Product::factory()->create(['category_id' => $filtrado->id, 'name' => 'V60']);

        $this->getJson('/api/products?category=espresso')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Blend Casa');
    }

    public function test_shows_a_product_by_slug(): void
    {
        $product = Product::factory()->create(['slug' => 'cerrado-mineiro-86']);

        $this->getJson('/api/products/cerrado-mineiro-86')
            ->assertOk()
            ->assertJsonPath('data.slug', $product->slug)
            ->assertJsonPath('data.price', $product->price_cents / 100);
    }

    public function test_admin_creates_a_product(): void
    {
        // actingAs do Sanctum finge um token válido: testa a rota protegida
        // sem precisar bater no /auth/login antes.
        Sanctum::actingAs(User::factory()->admin()->create());

        $category = Category::factory()->create();

        $payload = [
            'category_id' => $category->id,
            'name' => 'Café de teste',
            'slug' => 'cafe-de-teste',
            'origin' => 'Carmo de Minas, MG',
            'roast' => 'medium',
            'process' => 'natural',
            'tasting_notes' => 'chocolate, laranja',
            'price_cents' => 3990,
            'stock' => 10,
            'featured' => true,
            'description' => 'Um café para aprender a API.',
        ];

        $this->postJson('/api/products', $payload)
            ->assertCreated()
            ->assertJsonPath('data.slug', 'cafe-de-teste');

        $this->assertDatabaseHas('products', ['slug' => 'cafe-de-teste']);
    }

    public function test_rejects_invalid_product_payload(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/products', [
            'name' => 'Sem o resto',
        ])->assertUnprocessable();
    }

    public function test_guest_cannot_create_a_product(): void
    {
        // Sem token: 401 "quem é você?"
        $this->postJson('/api/products', [])->assertUnauthorized();
    }

    public function test_customer_cannot_create_a_product(): void
    {
        // Com token, mas sem permissão: 403 "sei quem você é, mas você não pode".
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/products', [])->assertForbidden();
    }

    public function test_customer_cannot_delete_a_product(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $product = Product::factory()->create();

        $this->deleteJson("/api/products/{$product->slug}")->assertForbidden();

        $this->assertDatabaseHas('products', ['id' => $product->id]);
    }

    public function test_admin_deletes_a_product(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        $product = Product::factory()->create();

        $this->deleteJson("/api/products/{$product->slug}")->assertNoContent();

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    /* ------------------------------------------------ filtros da loja */

    public function test_filters_products_by_several_roasts_at_once(): void
    {
        Product::factory()->create(['roast' => 'light', 'name' => 'Clara']);
        Product::factory()->create(['roast' => 'medium', 'name' => 'Média']);
        Product::factory()->create(['roast' => 'dark', 'name' => 'Escura']);

        $this->getJson('/api/products?roast[]=light&roast[]=dark')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonMissing(['name' => 'Média']);
    }

    public function test_a_filter_value_containing_a_comma_is_not_split(): void
    {
        // Origem é texto livre e vem com vírgula dentro. Se a vírgula fosse
        // separador, "Franca, SP" viraria "Franca" + "SP" e não acharia nada.
        Product::factory()->create(['origin' => 'Franca, SP', 'name' => 'Mogiana']);
        Product::factory()->create(['origin' => 'Piatã, BA']);

        $this->getJson('/api/products?'.http_build_query(['origin' => 'Franca, SP']))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Mogiana');
    }

    public function test_filters_products_by_process_and_origin(): void
    {
        Product::factory()->create([
            'process' => 'honey',
            'origin' => 'Franca, SP',
            'name' => 'Mogiana',
        ]);
        Product::factory()->create(['process' => 'natural', 'origin' => 'Franca, SP']);
        Product::factory()->create(['process' => 'honey', 'origin' => 'Piatã, BA']);

        $query = http_build_query(['process' => 'honey', 'origin' => 'Franca, SP']);

        $this->getJson('/api/products?'.$query)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Mogiana');
    }

    public function test_grupos_de_filtro_se_somam_em_vez_de_se_substituir(): void
    {
        $especial = Category::factory()->create(['slug' => 'especial']);
        $espresso = Category::factory()->create(['slug' => 'espresso']);

        Product::factory()->create([
            'category_id' => $especial->id,
            'roast' => 'light',
            'name' => 'Especial clara',
        ]);
        Product::factory()->create(['category_id' => $especial->id, 'roast' => 'dark']);
        Product::factory()->create(['category_id' => $espresso->id, 'roast' => 'light']);

        // Categoria E torra ao mesmo tempo: só o produto que atende aos dois.
        $this->getJson('/api/products?category=especial&roast=light')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Especial clara');
    }

    public function test_in_stock_hides_sold_out_products(): void
    {
        Product::factory()->create(['stock' => 0, 'name' => 'Esgotado']);
        Product::factory()->create(['stock' => 4, 'name' => 'Disponível']);

        $this->getJson('/api/products?in_stock=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Disponível');
    }

    public function test_sorts_products_by_price(): void
    {
        Product::factory()->create(['price_cents' => 6190, 'name' => 'Caro']);
        Product::factory()->create(['price_cents' => 2490, 'name' => 'Barato']);
        Product::factory()->create(['price_cents' => 4290, 'name' => 'Meio']);

        $this->getJson('/api/products?sort=price_asc')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Barato')
            ->assertJsonPath('data.2.name', 'Caro');

        $this->getJson('/api/products?sort=price_desc')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Caro');
    }

    public function test_sorts_products_by_name(): void
    {
        Product::factory()->create(['name' => 'Zurique']);
        Product::factory()->create(['name' => 'Alfenas']);

        $this->getJson('/api/products?sort=name')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Alfenas');
    }

    public function test_the_default_order_puts_featured_products_first(): void
    {
        Product::factory()->create(['featured' => false, 'name' => 'Comum']);
        Product::factory()->create(['featured' => true, 'name' => 'Destaque']);
        Product::factory()->create(['featured' => false, 'name' => 'Outro comum']);

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Destaque');
    }

    public function test_sort_recent_ignores_the_featured_flag(): void
    {
        Product::factory()->create(['featured' => true, 'name' => 'Destaque antigo']);
        $newest = Product::factory()->create(['featured' => false, 'name' => 'Comum novo']);

        $this->getJson('/api/products?sort=recent')
            ->assertOk()
            ->assertJsonPath('data.0.name', $newest->name);
    }

    public function test_an_unknown_sort_falls_back_to_the_default_order(): void
    {
        Product::factory()->create(['featured' => false, 'name' => 'Comum']);
        Product::factory()->create(['featured' => true, 'name' => 'Destaque']);

        $this->getJson('/api/products?sort=capivara')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Destaque');
    }

    public function test_facets_list_the_available_values_with_counts(): void
    {
        Product::factory()->create(['roast' => 'light', 'process' => 'lavado', 'price_cents' => 2490]);
        Product::factory()->create(['roast' => 'light', 'process' => 'natural', 'price_cents' => 4290]);
        Product::factory()->create(['roast' => 'dark', 'process' => 'natural', 'price_cents' => 6190]);

        $this->getJson('/api/products/facets')
            ->assertOk()
            ->assertJsonPath('data.total', 3)
            ->assertJsonPath('data.price.min', 24.9)
            ->assertJsonPath('data.price.max', 61.9)
            ->assertJsonPath('data.roasts.0.value', 'dark')
            ->assertJsonPath('data.roasts.0.count', 1)
            ->assertJsonPath('data.roasts.1.value', 'light')
            ->assertJsonPath('data.roasts.1.count', 2);
    }

    public function test_facets_route_is_not_read_as_a_product_slug(): void
    {
        // /products/facets casaria com /products/{product} se a ordem das
        // rotas estivesse errada, e devolveria 404.
        Product::factory()->create();

        $this->getJson('/api/products/facets')->assertOk();
    }
}
