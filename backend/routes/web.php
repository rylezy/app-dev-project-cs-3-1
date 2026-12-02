<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/api/status', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'SorSU Eventify Backend',
        'message' => 'Next.js is connected to Laravel.',
    ]);
});