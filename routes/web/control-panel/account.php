<?php

use App\Http\Controllers\ControlPanel\Account;
use Illuminate\Support\Facades\Route;

Route::get('/control-panel/account', [Account::class, 'index'])->name('account.index');
Route::post('/control-panel/account/save', [Account::class, 'save'])->name('account.save');
