<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category:slug}', [CategoryController::class, 'show']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/product/{product:slug}', [ProductController::class, 'show']);

Route::post('/purchase', [OrderController::class, 'store'])->middleware('throttle:checkout');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AccountController::class, 'show']);
    Route::get('/account/orders', [AccountController::class, 'orders'])->middleware('verified');
});
