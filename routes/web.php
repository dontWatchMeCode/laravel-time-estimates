<?php

use App\Http\Controllers\Admin\ProjectTypeController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EstimateController;
use App\Http\Controllers\InputController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RowController;
use App\Http\Controllers\TagController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('estimates/archived', [EstimateController::class, 'archived'])->name('estimates.archived');
    Route::post('estimates/{id}/restore', [EstimateController::class, 'restore'])->name('estimates.restore');
    Route::post('estimates/{estimate}/duplicate', [EstimateController::class, 'duplicate'])->name('estimates.duplicate');
    Route::post('estimates/{estimate}/import-rows', [EstimateController::class, 'importRows'])->name('estimates.import-rows');
    Route::get('estimates/{estimate}/assignees', [EstimateController::class, 'assignees'])->name('estimates.assignees');
    Route::post('estimates/{estimate}/assign', [EstimateController::class, 'assign'])->name('estimates.assign');
    Route::post('estimates/{estimate}/unassign', [EstimateController::class, 'unassign'])->name('estimates.unassign');
    Route::resource('estimates', EstimateController::class);
    Route::get('api/estimates/search', [EstimateController::class, 'search'])->name('estimates.search');
    Route::get('api/estimates/{estimate}', [EstimateController::class, 'apiShow'])
        ->middleware('throttle:polling')
        ->name('estimates.api.show');
    Route::get('api/clients/search', [ClientController::class, 'search'])->name('clients.search');
    Route::post('rows/reorder', [RowController::class, 'reorder'])->name('rows.reorder');
    Route::resource('rows', RowController::class)->only(['store', 'update', 'destroy']);
    Route::post('inputs', [InputController::class, 'store'])->name('inputs.store');
    Route::delete('inputs/{estimateRow}', [InputController::class, 'destroy'])->name('inputs.destroy');
    Route::get('tags', [TagController::class, 'index'])->name('tags.index');
    Route::post('tags', [TagController::class, 'store'])->middleware('throttle:tags')->name('tags.store');
    Route::delete('tags/{tag}', [TagController::class, 'destroy'])->name('tags.destroy');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::resource('project-types', ProjectTypeController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::get('users/api', [UserController::class, 'indexApi'])->name('users.api');
        Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::post('users/{user}/send-password-reset', [UserController::class, 'sendPasswordReset'])->name('users.send-password-reset');
        Route::post('impersonate/stop', [\App\Http\Controllers\Admin\ImpersonateController::class, 'stop'])->name('impersonate.stop');
        Route::post('impersonate/{user}', [\App\Http\Controllers\Admin\ImpersonateController::class, 'start'])->name('impersonate.start');
        Route::get('mail-test', [\App\Http\Controllers\Admin\MailTestController::class, 'index'])->name('mail-test.index');
        Route::post('mail-test/send', [\App\Http\Controllers\Admin\MailTestController::class, 'send'])->name('mail-test.send');
    });
});

require __DIR__.'/auth.php';
