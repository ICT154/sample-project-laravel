<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SessionController;

// Authentication
Route::get('/login', [AuthController::class, 'index'])->name('login.index');
Route::post('/login', [AuthController::class, 'login'])->name('login');
Route::match(['get', 'post'], '/logout', [AuthController::class, 'logout'])->name('logout');


Route::middleware('auth')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard.index');


    // Control Panel (˶˃ ᵕ ˂˶)
    require __DIR__ . '/web/control-panel/menu.php';
    require __DIR__ . '/web/control-panel/account.php';
    require __DIR__ . '/web/control-panel/user.php';
    require __DIR__ . '/web/control-panel/audit.php';
});
