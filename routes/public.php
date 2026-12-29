<?php

use App\Http\Controllers\MenuController;
use App\Http\Controllers\QuoteController;
use Illuminate\Support\Facades\Route;

Route::get('/', MenuController::class)->defaults('locale', 'en')->name('menu.en');
Route::get('/fr', MenuController::class)->defaults('locale', 'fr')->name('menu.fr');
Route::post('/quote', QuoteController::class)->name('quote');
