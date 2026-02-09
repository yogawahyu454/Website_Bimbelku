<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

use App\Models\TeacherSubject;
use App\Models\TeacherProfile;
use App\Models\Location;            
use App\Models\TeacherAvailability;
use App\Models\Classroom;
use App\Models\Rating;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name', 
        'email', 
        'password', 
        'role', 
        'status', 
        'school_name', 
        'grade',
        // [BARU] Tambahan kolom alamat
        'address',
        'maps_link'
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    // Relasi ke Profil Guru
    public function teacherProfile()
    {
        return $this->hasOne(TeacherProfile::class);
    }

    // Relasi ke Kelas yang dibuat (sebagai Guru)
    public function classrooms()
    {
        return $this->hasMany(Classroom::class, 'user_id');
    }

    // Relasi Murid ke Kelas (Many-to-Many)
    public function enrolledClasses()
    {
        return $this->belongsToMany(Classroom::class, 'class_students', 'student_id', 'classroom_id')
                    ->withPivot('joined_at');
    }

    // Relasi Lokasi Mengajar
    public function locations()
    {
        return $this->belongsToMany(Location::class, 'location_user', 'user_id', 'location_id');
    }

    // Relasi Ketersediaan Jadwal
    public function availabilities()
    {
        return $this->hasMany(TeacherAvailability::class, 'user_id');
    }

    // Relasi Mapel (Lewat Profile)
    public function subjects()
    {
        return $this->hasManyThrough(
            TeacherSubject::class,   
            TeacherProfile::class,   
            'user_id',               
            'teacher_profile_id',    
            'id',                    
            'id'                     
        );
    }

    // Relasi Rating
    public function ratings()
    {
        return $this->hasMany(Rating::class, 'teacher_id');
    }
}