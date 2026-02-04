<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // TARGET: Tabel 'teacher_subjects'
        Schema::table('teacher_subjects', function (Blueprint $table) {
            
            // Paket Online
            if (!Schema::hasColumn('teacher_subjects', 'price_online_4')) {
                $table->integer('price_online_4')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_online_8')) {
                $table->integer('price_online_8')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_online_12')) {
                $table->integer('price_online_12')->default(0);
            }

            // Paket Offline
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_4')) {
                $table->integer('price_offline_4')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_8')) {
                $table->integer('price_offline_8')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_12')) {
                $table->integer('price_offline_12')->default(0);
            }
        });
    }

    public function down()
    {
        Schema::table('teacher_subjects', function (Blueprint $table) {
            $table->dropColumn([
                'price_online_4', 'price_online_8', 'price_online_12',
                'price_offline_4', 'price_offline_8', 'price_offline_12'
            ]);
        });
    }
};