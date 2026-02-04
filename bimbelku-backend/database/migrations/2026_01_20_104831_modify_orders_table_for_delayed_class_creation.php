<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('orders', function (Blueprint $table) {
            // 1. Ubah classroom_id jadi nullable (Biar bisa kosong di awal)
            // Pastikan Anda sudah menginstall dbal: composer require doctrine/dbal (jika pakai Laravel < 10)
            $table->unsignedBigInteger('classroom_id')->nullable()->change();
            
            // 2. Tambah kolom snapshot
            // KITA GANTI POSISINYA: after('status') karena kolom 'type' tidak ada
            $table->json('class_details_snapshot')->nullable()->after('status'); 
        });
    }

    public function down()
    {
        Schema::table('orders', function (Blueprint $table) {
            // Kembalikan seperti semula jika rollback
            $table->unsignedBigInteger('classroom_id')->nullable(false)->change();
            $table->dropColumn('class_details_snapshot');
        });
    }
};