<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('teacher_subjects', function (Blueprint $table) {
            // PAKET GRUP ONLINE
            if (!Schema::hasColumn('teacher_subjects', 'price_online_group_4')) {
                $table->integer('price_online_group_4')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_online_group_8')) {
                $table->integer('price_online_group_8')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_online_group_12')) {
                $table->integer('price_online_group_12')->default(0);
            }

            // PAKET GRUP OFFLINE
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_group_4')) {
                $table->integer('price_offline_group_4')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_group_8')) {
                $table->integer('price_offline_group_8')->default(0);
            }
            if (!Schema::hasColumn('teacher_subjects', 'price_offline_group_12')) {
                $table->integer('price_offline_group_12')->default(0);
            }
        });
    }

    public function down()
    {
        Schema::table('teacher_subjects', function (Blueprint $table) {
            $table->dropColumn([
                'price_online_group_4', 'price_online_group_8', 'price_online_group_12',
                'price_offline_group_4', 'price_offline_group_8', 'price_offline_group_12'
            ]);
        });
    }
};