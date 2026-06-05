<?php

use App\Http\Controllers\ControlPanel\MenuController;
use Illuminate\Support\Facades\Route;

Route::resource('control-panel/menu', MenuController::class)
    ->only(['index', 'create', 'store', 'edit', 'update', 'destroy'])
    ->names([
        'index' => 'menu.index',
        'create' => 'menu.create',
        'store' => 'menu.store',
        'edit' => 'menu.edit',
        'update' => 'menu.update',
        'destroy' => 'menu.destroy',
    ]);
Route::post('control-panel/menu/{id}/toggle', [MenuController::class, 'toggle'])->name('menu.toggle');
Route::post('control-panel/menu/data', [MenuController::class, 'getData'])->name('menu.getData');
Route::get('control-panel/menu/{id}/details', [MenuController::class, 'getDetails'])->name('menu.getDetails');
Route::get('control-panel/menu/{id}/get', [MenuController::class, 'get'])->name('menu.get');
Route::post('control-panel/menu/{id}/licence', [MenuController::class, 'licence'])->name('menu.licence');
