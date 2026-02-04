<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('teacher_profiles', function (Blueprint $table) {
            // Menambahkan kolom pengalaman (string/text) setelah location
            $table->string('experience')->nullable()->after('location'); 
        });
    }

    public function down()
    {
        Schema::table('teacher_profiles', function (Blueprint $table) {
            $table->dropColumn('experience');
        });
    }
};