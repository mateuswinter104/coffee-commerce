<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'category_id' => Category::factory(),
            'name' => Str::title($name),
            'slug' => Str::slug($name),
            'origin' => fake()->city().', '.fake()->randomElement(['MG', 'SP', 'BA', 'ES']),
            'roast' => fake()->randomElement(['light', 'medium', 'dark']),
            'process' => fake()->randomElement(['natural', 'lavado', 'honey']),
            'tasting_notes' => fake()->words(3, true),
            'price_cents' => fake()->numberBetween(2800, 8900),
            'stock' => fake()->numberBetween(0, 80),
            'featured' => false,
            'description' => fake()->paragraph(),
        ];
    }

    public function featured(): static
    {
        return $this->state(fn () => ['featured' => true]);
    }
}
