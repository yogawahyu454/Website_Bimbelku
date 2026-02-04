<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeacherSubject extends Model
{
    use HasFactory;

    protected $table = 'teacher_subjects';

    protected $guarded = ['id'];

    // Pastikan JANGAN ADA baris seperti: protected $name; atau protected $teacherProfile; disini.

    protected $casts = [
        'is_active' => 'boolean',
        'is_online' => 'boolean',
        'is_offline' => 'boolean',
        'is_private_active' => 'boolean',
        'is_group_active' => 'boolean',
        
        // Casting ke integer untuk memastikan harga aman
        'price_online_private' => 'integer',
        'price_online_group' => 'integer',
        'price_offline_private' => 'integer',
        'price_offline_group' => 'integer',

        'price_online_4' => 'integer',
        'price_online_8' => 'integer',
        'price_online_12' => 'integer',
        'price_offline_4' => 'integer',
        'price_offline_8' => 'integer',
        'price_offline_12' => 'integer',

        'price_online_group_4' => 'integer',
        'price_online_group_8' => 'integer',
        'price_online_group_12' => 'integer',
        'price_offline_group_4' => 'integer',
        'price_offline_group_8' => 'integer',
        'price_offline_group_12' => 'integer',
    ];

    // Relasi WAJIB PUBLIC
    public function teacherProfile() {
        return $this->belongsTo(TeacherProfile::class, 'teacher_profile_id');
    }
}