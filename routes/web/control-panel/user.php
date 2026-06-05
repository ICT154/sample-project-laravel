<?php

use App\Http\Controllers\ControlPanel\UserController;
use Illuminate\Support\Facades\Route;

Route::resource('control-panel/user', UserController::class)
    ->only(['index', 'create', 'store', 'edit', 'update', 'destroy'])
    ->names([
        'index' => 'user.index',
        'create' => 'user.create',
        'store' => 'user.store',
        'edit' => 'user.edit',
        'update' => 'user.update',
        'destroy' => 'user.destroy',
    ]);
Route::post('control-panel/user/{id}/toggle', [UserController::class, 'toggle'])->name('user.toggle');
Route::post('control-panel/user/data', [UserController::class, 'getData'])->name('users.getData');
Route::get('control-panel/user/{user}/details', [UserController::class, 'getDetails'])->name('users.getDetails');
Route::get('control-panel/user/autocomplete', [UserController::class, 'getAutocomplete'])->name('users.getAutocomplete');

Route::get('/control-panel/user/change-password', [UserController::class, 'changePassword'])->name('user.change-password');
Route::post('/control-panel/user/change-password', [UserController::class, 'updatePassword'])->name('user.update-password');
