<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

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

        // Limite de tentativas de login.
        //
        // O throttle padrão conta por IP. Aqui isso não serve: o front Next
        // conversa com a API pelo servidor dele, então TODO login chega com o
        // mesmo IP — seis senhas erradas de uma pessoa trancariam a loja
        // inteira. Por isso a chave é o e-mail (mais o IP, que ajuda quando a
        // API é chamada direto).
        RateLimiter::for('login', function (Request $request) {
            $email = Str::lower((string) $request->input('email'));

            return Limit::perMinute(6)->by($email.'|'.$request->ip());
        });
    }
}
