<?php

use App\Http\Controllers\Api\AppStateController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ExerciseController;
use App\Http\Controllers\Api\PlannedDayController;
use App\Http\Controllers\Api\WorkoutController;
use App\Http\Controllers\Api\WorkoutPrescriptionController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->group(function (): void {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:30,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:30,1');
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::middleware('auth:web')->group(function (): void {
        Route::get('/bootstrap', [AppStateController::class, 'bootstrap']);
        Route::put('/settings', [AppStateController::class, 'updateSettings']);
        Route::post('/backup/import', [AppStateController::class, 'importBackup']);
        Route::post('/reset', [AppStateController::class, 'resetAll']);

        Route::post('/exercises', [ExerciseController::class, 'store']);
        Route::delete('/exercises/{id}', [ExerciseController::class, 'destroy']);
        Route::post('/exercises/{id}/image', [ExerciseController::class, 'updateImage']);

        Route::put('/active-workout', [WorkoutController::class, 'saveActive']);
        Route::delete('/active-workout', [WorkoutController::class, 'discardActive']);
        Route::post('/active-workout/finish', [WorkoutController::class, 'finishActive']);
        Route::delete('/workouts/{id}', [WorkoutController::class, 'destroy']);

        Route::put('/planned-days/{date}', [PlannedDayController::class, 'upsert']);
        Route::delete('/planned-days/{date}', [PlannedDayController::class, 'destroy']);

        Route::get('/prescriptions/{category}/file', [WorkoutPrescriptionController::class, 'showFile']);
        Route::post('/prescriptions/{category}', [WorkoutPrescriptionController::class, 'store']);
        Route::delete('/prescriptions/{category}', [WorkoutPrescriptionController::class, 'destroy']);
    });
});
