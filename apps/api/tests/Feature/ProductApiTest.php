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
}
