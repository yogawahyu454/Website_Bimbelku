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
    // Pastikan nama tabelnya 'class_sessions'
    Schema::table('class_sessions', function (Blueprint $table) {
        // Cek dulu biar gak error double
        if (!Schema::hasColumn('class_sessions', 'date')) {
            $table->date('date')->nullable()->after('title');
        }
    });
}

public function down()
{
    Schema::table('class_sessions', function (Blueprint $table) {
        $table->dropColumn('date');
    });
}
};
