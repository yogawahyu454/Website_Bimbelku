<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeacherProfile extends Model
{
    use HasFactory;

    protected $table = 'teacher_profiles';

    protected $guarded = ['id'];

    // Relasi WAJIB PUBLIC
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function subjects()
    {
        return $this->hasMany(TeacherSubject::class, 'teacher_profile_id');
    }

    public function locations()
    {
        return $this->belongsToMany(Location::class, 'location_teacher', 'teacher_profile_id', 'location_id');
    }
}