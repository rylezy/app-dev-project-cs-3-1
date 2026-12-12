<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\QrAttendanceController;
use App\Http\Controllers\RegistrationController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [EventController::class, 'categories']);
Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{event}', [EventController::class, 'show']);
Route::get('/events/{event}/banner', [EventController::class, 'banner']);
Route::middleware(['auth:sanctum', 'active'])->group(function (): void {
    Route::get('/user', [AuthController::class, 'me']);
    Route::get('/dashboard', DashboardController::class);
    foreach (['student', 'organizer', 'admin'] as $role) {
        Route::get('/access/'.$role, fn () => response()->json(['message' => 'Access granted.']))->middleware('role:'.$role);
    }
    Route::middleware('role:student')->group(function (): void {
        Route::get('/registrations', [RegistrationController::class, 'index']);
        Route::get('/registrations/{registration}/ticket', [QrAttendanceController::class, 'ticket']);
        Route::post('/events/{event}/registrations', [RegistrationController::class, 'store']);
        Route::post('/registrations/{registration}/cancel', [RegistrationController::class, 'cancel']);
    });
    Route::middleware('role:organizer,admin')->group(function (): void {
        Route::get('/managed-events', [EventController::class, 'managed']);
        Route::post('/events', [EventController::class, 'store'])->middleware('role:organizer');
        Route::put('/events/{event}', [EventController::class, 'update']);
        Route::post('/events/{event}/publish', [EventController::class, 'publish'])->middleware('role:organizer');
        Route::post('/events/{event}/cancel', [EventController::class, 'cancel']);
        Route::get('/events/{event}/report', [AttendanceController::class, 'report']);
        Route::post('/events/{event}/attendance/{registration}', [AttendanceController::class, 'store']);
        Route::post('/events/{event}/qr-check-in', [QrAttendanceController::class, 'scan'])->middleware('throttle:60,1');
        Route::post('/events/{event}/finalize', [AttendanceController::class, 'finalize']);
    });
    Route::prefix('admin')->middleware('role:admin')->group(function (): void {
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}', [AdminController::class, 'updateUser']);
        Route::get('/categories', [AdminController::class, 'categories']);
        Route::post('/categories', [AdminController::class, 'storeCategory']);
        Route::patch('/categories/{category}', [AdminController::class, 'updateCategory']);
    });
});
