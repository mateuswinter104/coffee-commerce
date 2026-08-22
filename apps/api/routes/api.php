<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => [
    'ok' => true,
    'app' => config('app.name'),
]);

/*
 * Autenticação.
 *
 * register/login são públicas (é onde a pessoa consegue o token).
 * me/logout exigem o token, por isso ficam atrás de auth:sanctum.
 */
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);

    // Limite de tentativas contra força bruta. O limiter "login" está
    // definido no AppServiceProvider e conta por e-mail, não por IP.
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

/*
 * Catálogo.
 *
 * Ler é público (a loja precisa aparecer para visitantes).
 * Escrever exige estar logado (auth:sanctum -> 401) E ser admin (can -> 403).
 */
Route::get('/categories', [CategoryController::class, 'index']);

// Antes do apiResource: /products/facets casaria com /products/{product}
// e viraria uma busca por slug "facets", que não existe.
Route::get('/products/facets', [ProductController::class, 'facets']);

Route::apiResource('products', ProductController::class)->only(['index', 'show']);

Route::apiResource('products', ProductController::class)
    ->except(['index', 'show'])
    ->middleware(['auth:sanctum', 'can:manage-products']);
