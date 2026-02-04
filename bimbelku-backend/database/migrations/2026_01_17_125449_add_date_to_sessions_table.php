<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sessions', function (Blueprint $table) {
            // 1. Cek apakah kolom 'title' sudah ada? Jika belum, buatkan.
            // (Ini untuk mengatasi error "Unknown column title")
            if (!Schema::hasColumn('sessions', 'title')) {
                $table->string('title')->nullable();
            }

            // 2. Cek apakah kolom 'classroom_id' sudah ada? (Penting untuk relasi ke kelas)
            if (!Schema::hasColumn('sessions', 'classroom_id')) {
                 // Asumsi classroom_id adalah foreign key ke table classrooms
                 $table->foreignId('classroom_id')->nullable()->constrained('classrooms')->onDelete('cascade');
            }

            // 3. Tambahkan kolom 'date' yang diminta
            // Kita hapus "->after('title')" agar lebih aman dan tidak error posisi
            if (!Schema::hasColumn('sessions', 'date')) {
                $table->date('date')->nullable();
            }
            
            // 4. Tambahkan kolom lain yang mungkin dibutuhkan logic aplikasi jika belum ada
            if (!Schema::hasColumn('sessions', 'time')) $table->string('time')->nullable();
            if (!Schema::hasColumn('sessions', 'content')) $table->text('content')->nullable();
            if (!Schema::hasColumn('sessions', 'meet_link')) $table->string('meet_link')->nullable();
            if (!Schema::hasColumn('sessions', 'is_completed')) $table->boolean('is_completed')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('sessions', function (Blueprint $table) {
            if (Schema::hasColumn('sessions', 'date')) {
                $table->dropColumn('date');
            }
        });
    }
};