<?php

use App\Http\Controllers\ControlPanel\AuditController;
use Illuminate\Support\Facades\Route;

Route::resource('control-panel/audit', AuditController::class)
    ->only(['index'])
    ->names([
        'index' => 'audit.index',
    ]);
Route::post('control-panel/audit/data', [AuditController::class, 'getData'])->name('audit.getData');
