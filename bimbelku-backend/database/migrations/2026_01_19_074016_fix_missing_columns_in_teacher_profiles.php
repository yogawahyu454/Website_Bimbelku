<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teacher_profiles', function (Blueprint $table) {
            
            // 1. Cek Cover Image
            if (!Schema::hasColumn('teacher_profiles', 'cover_image')) {
                $table->string('cover_image')->nullable()->after('user_id');
            }

            // 2. Cek Bank Name
            if (!Schema::hasColumn('teacher_profiles', 'bank_name')) {
                $table->string('bank_name')->nullable();
            }

            // 3. Cek Account Number (Kemungkinan ini yang hilang kemarin)
            if (!Schema::hasColumn('teacher_profiles', 'account_number')) {
                $table->string('account_number')->nullable();
            }

            // 4. Cek Account Name
            if (!Schema::hasColumn('teacher_profiles', 'account_name')) {
                $table->string('account_name')->nullable();
            }
        });
    }

    public function down(): void
    {
        // Kosongkan saja agar aman
    }
};