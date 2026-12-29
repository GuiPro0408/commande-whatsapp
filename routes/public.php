<?php

use App\Http\Controllers\MenuController;
use Illuminate\Support\Facades\Route;

Route::get('/', MenuController::class)->defaults('locale', 'fr')->name('menu.fr');
Route::get('/en', MenuController::class)->defaults('locale', 'en')->name('menu.en');
