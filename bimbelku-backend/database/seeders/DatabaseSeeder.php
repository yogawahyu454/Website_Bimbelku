<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Location;
use App\Models\TeacherProfile;
use App\Models\TeacherAvailability;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. BUAT DATA LOKASI
        $hubPusat = Location::create([
            'name' => 'Hub Surabaya Pusat',
            'city' => 'Surabaya',
            'address' => 'Jl. Basuki Rahmat No. 10',
            'maps_link' => 'https://maps.google.com/?q=surabaya',
            'is_active' => true
        ]);

        $mcdBarat = Location::create([
            'name' => 'McD HR Muhammad',
            'city' => 'Surabaya',
            'address' => 'Jl. HR Muhammad No. 55',
            'maps_link' => 'https://maps.google.com/?q=mcd',
            'is_active' => true
        ]);

        // 2. BUAT DATA GURU (PAK BUDI)
        $guru = User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi@guru.com',
            'password' => Hash::make('password123'), // Password Guru
            'role' => 'teacher',
            'status' => 'active', 
        ]);

        // 3. SETTING PROFIL GURU
        TeacherProfile::create([
            'user_id' => $guru->id,
            'title' => 'Guru Matematika Senior',
            'bio' => 'Berpengalaman 10 tahun mengajar Olimpiade.',
            'experience' => '10 Tahun',
            'price_online' => 50000,
            'price_offline' => 75000,
            'whatsapp_number' => '081234567890',
            'location' => 'Surabaya',
        ]);

        // 4. HUBUNGKAN GURU KE LOKASI
        $guru->locations()->attach($hubPusat->id);

        // 5. BUAT JADWAL MENGAJAR (VERSI BARU - PAKAI SLOTS)
        TeacherAvailability::create([
            'user_id' => $guru->id,
            'day' => 'Senin',
            'slots' => ['13:00', '14:00'], // Format Array (JSON)
            'is_active' => true
        ]);
        
        TeacherAvailability::create([
            'user_id' => $guru->id,
            'day' => 'Rabu',
            'slots' => ['10:00', '11:00'], // Format Array (JSON)
            'is_active' => true
        ]);
        
        // 6. PANGGIL ADMIN SEEDER (PENTING!)
        // Ini akan menjalankan file AdminSeeder.php yang passwordnya 'admin123'
        $this->call([
            AdminSeeder::class,
        ]);
    }
}