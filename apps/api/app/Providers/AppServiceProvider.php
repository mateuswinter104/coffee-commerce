<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Gate = regra de permissão que NÃO depende de um registro específico.
        // "Pode mexer no catálogo?" vale para o catálogo inteiro, não para um
        // produto em particular. Quando a regra virar por-registro (ex.: "só o
        // dono edita o próprio pedido"), aí sim o certo é uma Policy.
        Gate::define('manage-products', fn (User $user) => $user->isAdmin());
    }
}
