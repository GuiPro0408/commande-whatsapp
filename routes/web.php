<?php

use App\Http\Controllers\Merchant\CategoryController;
use App\Http\Controllers\Merchant\ProductController;
use App\Http\Controllers\Merchant\SessionController;
use App\Http\Controllers\Merchant\SettingsController;
use Illuminate\Support\Facades\Route;

/*
 * Espace commerçant : un seul compte, créé par « php artisan shop:owner ». Pas d'inscription.
 */
Route::prefix('gestion')->group(function (): void {
    Route::middleware('guest')->group(function (): void {
        Route::get('connexion', [SessionController::class, 'create'])->name('login');
        Route::post('connexion', [SessionController::class, 'store'])->name('login.store');
    });

    Route::middleware(['auth', 'auth.session'])->name('merchant.')->group(function (): void {
        Route::post('deconnexion', [SessionController::class, 'destroy'])->name('logout');

        Route::get('/', [ProductController::class, 'index'])->name('products.index');
        Route::get('produits/nouveau', [ProductController::class, 'create'])->name('products.create');
        Route::post('produits', [ProductController::class, 'store'])->name('products.store');
        Route::get('produits/{product}', [ProductController::class, 'edit'])->whereNumber('product')->name('products.edit');
        Route::put('produits/{product}', [ProductController::class, 'update'])->whereNumber('product')->name('products.update');
        Route::delete('produits/{product}', [ProductController::class, 'destroy'])->whereNumber('product')->name('products.destroy');
        Route::patch('produits/{product}/disponibilite', [ProductController::class, 'availability'])->whereNumber('product')->name('products.availability');
        Route::patch('produits/{product}/position', [ProductController::class, 'move'])->whereNumber('product')->name('products.move');

        Route::get('categories', [CategoryController::class, 'index'])->name('categories.index');
        Route::post('categories', [CategoryController::class, 'store'])->name('categories.store');
        Route::put('categories/{category}', [CategoryController::class, 'update'])->whereNumber('category')->name('categories.update');
        Route::delete('categories/{category}', [CategoryController::class, 'destroy'])->whereNumber('category')->name('categories.destroy');
        Route::patch('categories/{category}/position', [CategoryController::class, 'move'])->whereNumber('category')->name('categories.move');

        Route::get('reglages', [SettingsController::class, 'edit'])->name('settings.edit');
        Route::put('reglages/boutique', [SettingsController::class, 'shop'])->name('settings.shop');
        Route::put('reglages/horaires', [SettingsController::class, 'hours'])->name('settings.hours');
        Route::put('reglages/livraison', [SettingsController::class, 'zones'])->name('settings.zones');
    });
});
