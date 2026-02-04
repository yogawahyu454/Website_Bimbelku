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
    Schema::table('classrooms', function (Blueprint $table) {
        $table->string('day')->nullable()->after('status');  // Simpan Hari (Senin)
        $table->string('time')->nullable()->after('day');    // Simpan Jam (09:00)
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('classrooms', function (Blueprint $table) {
            //
        });
    }
};
