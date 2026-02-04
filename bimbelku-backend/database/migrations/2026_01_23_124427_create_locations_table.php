<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // [SOLUSI ANTI ERROR 1451]
        // Kita matikan dulu pengecekan Foreign Key biar bisa hapus paksa
        Schema::disableForeignKeyConstraints();
        
        Schema::dropIfExists('location_teacher');
        Schema::dropIfExists('locations');
        
        // Hidupkan lagi pengecekannya
        Schema::enableForeignKeyConstraints();

        // 1. Buat Tabel Locations (Master Data)
        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->string('name');         // Nama Tempat (Contoh: Cabang Tebet)
            $table->string('city');         // Kota
            $table->text('address');        // Alamat Lengkap
            $table->string('maps_link')->nullable(); 
            $table->string('image')->nullable();     
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Buat Tabel Pivot (Hubungan Guru <-> Lokasi)
        Schema::create('location_teacher', function (Blueprint $table) {
            $table->id();
            
            // Relasi ke Guru
            $table->foreignId('teacher_profile_id')
                  ->constrained('teacher_profiles')
                  ->onDelete('cascade');
            
            // Relasi ke Lokasi
            $table->foreignId('location_id')
                  ->constrained('locations')
                  ->onDelete('cascade');
                  
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::disableForeignKeyConstraints();
        Schema::dropIfExists('location_teacher');
        Schema::dropIfExists('locations');
        Schema::enableForeignKeyConstraints();
    }
};