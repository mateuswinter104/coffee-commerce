<?php

use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => [
    'ok' => true,
    'app' => config('app.name'),
]);

Route::get('/categories', [CategoryController::class, 'index']);
Route::apiResource('products', ProductController::class);
