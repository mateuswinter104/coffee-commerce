<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Café especial',
                'slug' => 'especial',
                'description' => 'Grãos pontuados acima de 80, com origem e processo rastreáveis.',
            ],
            [
                'name' => 'Espresso',
                'slug' => 'espresso',
                'description' => 'Blends e originários pensados para extração em espresso.',
            ],
            [
                'name' => 'Métodos filtrados',
                'slug' => 'filtrado',
                'description' => 'Cafés para V60, Chemex, prensa francesa e aeropress.',
            ],
            [
                'name' => 'Acessórios',
                'slug' => 'acessorios',
                'description' => 'Moedores, filtros e itens para o ritual do café.',
            ],
        ];

        foreach ($categories as $category) {
            Category::query()->updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
