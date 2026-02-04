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
    // PERHATIKAN: Nama tabelnya 'class_sessions' (jamak & pakai underscore)
    Schema::table('class_sessions', function (Blueprint $table) {
        // Kita cek dulu biar tidak error kalau sudah ada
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
