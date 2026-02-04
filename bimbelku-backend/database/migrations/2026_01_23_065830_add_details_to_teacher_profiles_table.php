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
    Schema::table('teacher_profiles', function (Blueprint $table) {
        // Kolom Harga
        $table->decimal('price_online', 10, 2)->default(0)->after('experience'); // Harga Zoom
        $table->decimal('price_offline', 10, 2)->default(0)->after('price_online'); // Harga Tatap Muka
        
        // Kolom WhatsApp (Wajib diisi nanti)
        $table->string('whatsapp_number')->nullable()->after('price_offline');
    });
}

public function down()
{
    Schema::table('teacher_profiles', function (Blueprint $table) {
        $table->dropColumn(['price_online', 'price_offline', 'whatsapp_number']);
    });
}
};
