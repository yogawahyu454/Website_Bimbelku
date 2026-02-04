<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payout extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'amount',
        'period',
        'total_classes',
        'proof_url', // Pastikan kolom ini ada di fillable
        'status'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}