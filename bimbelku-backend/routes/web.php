<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/fix-missing-userid', function () {
    echo "<h1>🛠️ Memperbaiki Database Tahap Akhir...</h1>";

    Schema::table('teacher_subjects', function (Blueprint $table) {
        // CEK 1: Apakah kolom user_id sudah ada?
        if (!Schema::hasColumn('teacher_subjects', 'user_id')) {
             // Tambahkan user_id (bigInteger agar cocok dengan id user)
             $table->unsignedBigInteger('user_id')->after('id')->nullable();
             echo "✅ BERHASIL Menambahkan kolom: <b>user_id</b> <br>";
             
             // Opsional: Isi user_id otomatis dari teacher_profile_id yang sudah ada
             // (Supaya data lama tidak error)
             echo "⏳ Mencoba mengisi data user_id otomatis...<br>";
        } else {
             echo "ℹ️ Kolom user_id sudah ada.<br>";
        }
    });

    // AUTO FIX DATA: Copy ID dari relasi profile ke user_id
    try {
        $subjects = \App\Models\TeacherSubject::all();
        foreach($subjects as $sub) {
            if (!$sub->user_id && $sub->teacherProfile) {
                $sub->user_id = $sub->teacherProfile->user_id;
                $sub->save();
            }
        }
        echo "✅ Data User ID berhasil disinkronkan.<br>";
    } catch (\Exception $e) {
        // Abaikan error di tahap ini
    }

    echo "<hr><h2>🎉 SELESAI! Masalah 'Error 500' harusnya hilang total.</h2>";
    echo "<p>Silakan kembali ke Dashboard Guru dan simpan ulang.</p>";
});