<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            // Relasi ke Guru (User)
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            
            // Info Dasar Mapel
            $table->string('name'); // Contoh: Matematika, Fisika
            $table->boolean('is_online')->default(false);
            $table->boolean('is_offline')->default(false);

            // --- HARGA DASAR (Lama) ---
            $table->decimal('price_online_private', 12, 2)->nullable()->default(0);
            $table->decimal('price_online_group', 12, 2)->nullable()->default(0);
            $table->decimal('price_offline_private', 12, 2)->nullable()->default(0);
            $table->decimal('price_offline_group', 12, 2)->nullable()->default(0);

            // --- HARGA PAKET ONLINE (Baru) ---
            $table->decimal('price_online_4', 12, 2)->nullable()->default(0);
            $table->decimal('price_online_8', 12, 2)->nullable()->default(0);
            $table->decimal('price_online_12', 12, 2)->nullable()->default(0);

            // --- HARGA PAKET OFFLINE (Baru) ---
            $table->decimal('price_offline_4', 12, 2)->nullable()->default(0);
            $table->decimal('price_offline_8', 12, 2)->nullable()->default(0);
            $table->decimal('price_offline_12', 12, 2)->nullable()->default(0);

            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('subjects');
    }
};