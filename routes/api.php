<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\PartnerController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\RechnungController;
use App\Http\Controllers\Api\AnalyticsController;

// Public Authentication Routes
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

// Protected routes
Route::middleware('auth:api')->group(function () {
    // Auth routes that require authentication
    Route::prefix('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::get('me', [AuthController::class, 'me']);
        Route::post('change-password', [AuthController::class, 'changePassword']);
    });

    // Job Routes
    Route::prefix('jobs')->group(function () {
        Route::get('/', [JobController::class, 'index']);
        Route::post('/', [JobController::class, 'store']);
        Route::get('{id}', [JobController::class, 'show']);
        Route::put('{id}', [JobController::class, 'update']);
        Route::delete('{id}', [JobController::class, 'destroy']);
        Route::post('{id}/interest', [JobController::class, 'expressInterest']);
        Route::post('{id}/approve', [JobController::class, 'approve']);
        Route::post('{id}/reject', [JobController::class, 'reject']);
    });

    // Partner Routes
    Route::prefix('partners')->group(function () {
        Route::get('/', [PartnerController::class, 'index']);
        Route::post('/', [PartnerController::class, 'store']);
        Route::get('{id}', [PartnerController::class, 'show']);
        Route::put('{id}', [PartnerController::class, 'update']);
        Route::delete('{id}', [PartnerController::class, 'destroy']);
    });

    // Admin Users Route (for partners to get admin users to send messages)
    Route::get('admin-users', [PartnerController::class, 'getAdminUsers']);

    // Message Routes
    Route::prefix('messages')->group(function () {
        Route::get('/', [MessageController::class, 'index']);
        Route::post('/', [MessageController::class, 'store']);
        Route::get('unread/count', [MessageController::class, 'unreadCount']);
        Route::get('{id}', [MessageController::class, 'show']);
        Route::put('{id}/read', [MessageController::class, 'markAsRead']);
        Route::delete('{id}', [MessageController::class, 'destroy']);
    });

    // Rechnung (Invoice) Routes
    Route::prefix('rechnungen')->group(function () {
        Route::get('/', [RechnungController::class, 'index']);
        Route::post('/', [RechnungController::class, 'store']);
        Route::get('{id}', [RechnungController::class, 'show']);
        Route::put('{id}', [RechnungController::class, 'update']);
        Route::delete('{id}', [RechnungController::class, 'destroy']);
        Route::post('{id}/upload-pdf', [RechnungController::class, 'uploadPdf']);
        Route::get('{id}/download', [RechnungController::class, 'downloadPdf']);
    });

    // Analytics Routes
    Route::prefix('analytics')->group(function () {
        Route::get('dashboard', [AnalyticsController::class, 'dashboard']);
        Route::get('jobs-by-month', [AnalyticsController::class, 'jobsByMonth']);
        Route::get('partner-performance', [AnalyticsController::class, 'partnerPerformance']);
    });
});