<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        // 1. TAMBAHKAN BARIS INI (Hapus tabel lama jika ada)
        Schema::dropIfExists('teacher_availabilities');

        // 2. Baru buat tabel baru dengan struktur 'slots'
        Schema::create('teacher_availabilities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('day'); // Senin, Selasa...
            
            // Pastikan kolom ini bernama 'slots' dan tipe 'json'
            $table->json('slots')->nullable(); 
            
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('teacher_availabilities', function (Blueprint $table) {
            //
        });
    }
};
