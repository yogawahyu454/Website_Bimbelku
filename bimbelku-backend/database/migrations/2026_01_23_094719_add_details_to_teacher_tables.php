<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // 1. PERBAIKAN TABEL SUBJECTS (MAPEL)
        Schema::table('teacher_subjects', function (Blueprint $table) {
            
            // A. Pastikan kolom dasar 'price_online' & 'price_offline' ada dulu
            if (!Schema::hasColumn('teacher_subjects', 'price_online')) {
                $table->integer('price_online')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline')) {
                $table->integer('price_offline')->default(0);
            }

            // B. Tambahkan 4 Kolom Harga Detail (Tanpa 'after' biar aman)
            if (!Schema::hasColumn('teacher_subjects', 'price_online_private')) {
                $table->integer('price_online_private')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_online_group')) {
                $table->integer('price_online_group')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_private')) {
                $table->integer('price_offline_private')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_group')) {
                $table->integer('price_offline_group')->default(0);
            }

            // C. Tambahkan status aktif online/offline
            if (!Schema::hasColumn('teacher_subjects', 'is_online')) {
                $table->boolean('is_online')->default(true);
            }
            if (!Schema::hasColumn('teacher_subjects', 'is_offline')) {
                $table->boolean('is_offline')->default(true);
            }
        });

        // 2. PERBAIKAN TABEL PROFIL (SAMPUL)
        Schema::table('teacher_profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('teacher_profiles', 'cover')) {
                // Hapus 'after' supaya tidak error kalau kolom 'photo' tidak ketemu
                $table->string('cover')->nullable(); 
            }
        });
    }

    public function down()
    {
        // Rollback (Hapus kolom kalau migrasi dibatalkan)
        Schema::table('teacher_subjects', function (Blueprint $table) {
            $columns = [
                'price_online_private', 'price_online_group', 
                'price_offline_private', 'price_offline_group',
                'is_online', 'is_offline',
                'price_online', 'price_offline' // Hapus juga yg legacy
            ];
            // Cek satu2 sebelum drop biar gak error
            foreach ($columns as $col) {
                if (Schema::hasColumn('teacher_subjects', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('teacher_profiles', function (Blueprint $table) {
            if (Schema::hasColumn('teacher_profiles', 'cover')) {
                $table->dropColumn('cover');
            }
        });
    }
};