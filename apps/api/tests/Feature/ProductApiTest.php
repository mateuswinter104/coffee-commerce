<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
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

    public function test_creates_a_product(): void
    {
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
        $this->postJson('/api/products', [
            'name' => 'Sem o resto',
        ])->assertUnprocessable();
    }
}
