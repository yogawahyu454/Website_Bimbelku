<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\TeacherController;
use App\Http\Controllers\Api\ClassroomController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\AdminLocationController; 
use App\Http\Controllers\Api\TeacherScheduleController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AdminClassController;
use App\Http\Controllers\Api\NoteController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ========================================================================
// 1. ROUTE PUBLIC (Tidak butuh login)
// ========================================================================
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/tutors', [PublicController::class, 'getTutors']);
Route::get('/tutors/{id}', [PublicController::class, 'getTutorDetail']);
Route::get('/settings/footer', [PublicController::class, 'getFooterSettings']);
Route::get('/teachers/{id}', [TeacherController::class, 'show']);
Route::get('/locations', [AdminLocationController::class, 'index']);
Route::get('/public/teachers/{id}/schedule', [TeacherScheduleController::class, 'getPublicSchedule']);
Route::get('/socials', [AdminController::class, 'getSocials']);


// ========================================================================
// 2. ROUTE PRIVATE (Butuh Login)
// ========================================================================
Route::middleware(['auth:sanctum'])->group(function () {

    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // --- FITUR CHAT BANTUAN (Tickets) ---
    Route::get('/tickets/my', [TicketController::class, 'myTickets']); 
    Route::post('/tickets', [TicketController::class, 'store']);       
    Route::get('/tickets/{id}', [TicketController::class, 'show']);    
    Route::post('/tickets/{id}/reply', [TicketController::class, 'reply']); 
    Route::post('/tickets/{id}/close', [TicketController::class, 'close']); 


    // --- Route Murid ---
    Route::get('/student/orders/{id}/status', [StudentController::class, 'checkOrderStatus']);
    Route::get('/student/classes', [StudentController::class, 'getMyClasses']); 
    Route::post('/checkout', [OrderController::class, 'checkout']); 
    Route::post('/orders/{id}/pay', [OrderController::class, 'pay']); 
    Route::get('/active-order', [OrderController::class, 'getActiveOrder']); 
    Route::post('/orders/{id}/cancel', [OrderController::class, 'cancelOrder']); 
    Route::get('/orders', [OrderController::class, 'index']); 
    Route::get('/payment-settings', [AdminController::class, 'getPaymentSettings']);

    // Route Notifikasi
    Route::post('/admin/notifications/send', [NotificationController::class, 'send']); // Admin kirim
    Route::get('/notifications', [NotificationController::class, 'index']); // User ambil
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead']); // Baca 1
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']); // Baca semua

    Route::get('/notes', [NoteController::class, 'index']);
    Route::post('/notes', [NoteController::class, 'store']);
    Route::put('/notes/{id}', [NoteController::class, 'update']);
    Route::delete('/notes/{id}', [NoteController::class, 'destroy']);
    

    // --- Route Guru ---
    Route::prefix('teacher')->group(function () {
        Route::get('/profile', [TeacherController::class, 'getProfile']);
        Route::post('/profile', [TeacherController::class, 'updateProfile']);
        Route::post('/offline-settings', [TeacherController::class, 'updateOfflineSettings']);
        Route::post('/subjects', [TeacherController::class, 'syncSubjects']);
        Route::post('/subjects/{id}/toggle', [TeacherController::class, 'toggleSubjectStatus']); 
        Route::post('/bank', [TeacherController::class, 'updateBank']);
        Route::get('/salary', [TeacherController::class, 'getSalaryData']); 
        Route::get('/classes', [ClassroomController::class, 'index']);
        Route::post('/classes', [ClassroomController::class, 'store']);
        Route::put('/classes/{id}', [ClassroomController::class, 'update']);
        Route::delete('/classes/{id}', [ClassroomController::class, 'destroy']);
        Route::post('/classes/{id}/reset', [ClassroomController::class, 'resetClass']);
        Route::delete('/classes/{classId}/students/{studentId}', [ClassroomController::class, 'removeStudent']);
        Route::post('/sessions/{sessionId}', [ClassroomController::class, 'updateSession']);
        Route::get('/schedule', [TeacherScheduleController::class, 'index']);
        Route::post('/schedule', [TeacherScheduleController::class, 'update']);
    });


    // --- Route Admin ---
    Route::prefix('admin')->group(function () {
        Route::get('/locations', [AdminLocationController::class, 'index']);
        Route::post('/locations', [AdminLocationController::class, 'store']);
        Route::post('/locations/{id}', [AdminLocationController::class, 'update']); 
        Route::delete('/locations/{id}', [AdminLocationController::class, 'destroy']);
        
        Route::get('/pending-teachers', [AdminController::class, 'getPendingTeachers']);
        Route::get('/history-teachers', [AdminController::class, 'getHistoryTeachers']);
        Route::post('/verify-teacher', [AdminController::class, 'verifyTeacher']);
        
        Route::get('/users', [AdminController::class, 'getUsers']);
        Route::post('/users/status', [AdminController::class, 'updateUserStatus']);
        
        Route::get('/orders', [AdminController::class, 'getOrders']);
        Route::post('/verify-payment', [AdminController::class, 'verifyPayment']);
        
        Route::get('/payment-settings', [AdminController::class, 'getPaymentSettings']); 
        Route::post('/payment-settings', [AdminController::class, 'updatePaymentSettings']);
        
        Route::get('/finance', [AdminController::class, 'getFinanceData']);
        Route::post('/payout', [AdminController::class, 'processPayout']);

        // Route untuk Setting Komisi
        Route::get('/commission-setting', [AdminController::class, 'getCommissionSetting']);
        Route::post('/commission-setting', [AdminController::class, 'updateCommissionSetting']);
        
        Route::get('/dashboard-stats', [AdminController::class, 'getDashboardStats']);
        
        Route::get('/pending-students', [AdminController::class, 'getPendingStudents']);
        Route::post('/verify-student', [AdminController::class, 'verifyStudent']);
        Route::get('/student-history', [AdminController::class, 'getStudentHistory']);
        
        Route::get('/tickets', [TicketController::class, 'index']);
        
        Route::post('/settings/footer', [AdminController::class, 'updateFooterSettings']);
        
        Route::post('/socials', [AdminController::class, 'storeSocial']);
        Route::delete('/socials/{id}', [AdminController::class, 'deleteSocial']);

        // [FIXED] Hapus prefix '/admin' di sini karena sudah ada di grup
        Route::get('/classes', [AdminClassController::class, 'index']); 
        Route::get('/classes/{id}', [AdminClassController::class, 'show']);
    });
});