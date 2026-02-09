<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Rating;
use App\Models\Classroom;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class RatingController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validasi Input
        $request->validate([
            'classroom_id' => 'required',
            'rating'       => 'required|integer|min:1|max:5',
            'review'       => 'nullable|string',
        ]);

        $user = Auth::user();
        
        // 2. Ambil Data Kelas
        $class = Classroom::find($request->classroom_id);

        if (!$class) {
            return response()->json(['message' => 'Kelas tidak ditemukan'], 404);
        }

        // [DEBUG] Pastikan pemilik kelas (guru) ada
        if (!$class->user_id) {
            return response()->json(['message' => 'Data guru pada kelas ini tidak valid (user_id null).'], 500);
        }

        // 3. Cek Duplikasi (Agar tidak review 2 kali)
        $existingRating = Rating::where('classroom_id', $class->id)
                                ->where('student_id', $user->id)
                                ->exists();

        if ($existingRating) {
            return response()->json(['message' => 'Anda sudah mengulas kelas ini sebelumnya.'], 400);
        }

        // 4. Simpan ke Database dengan Error Catching
        try {
            DB::beginTransaction(); // Mulai transaksi database agar aman

            $rating = Rating::create([
                'classroom_id' => $class->id,
                'student_id'   => $user->id,
                'teacher_id'   => $class->user_id, // Mengambil ID Guru dari user_id pemilik kelas
                'rating'       => $request->rating,
                'review'       => $request->review
            ]);

            DB::commit(); // Simpan permanen

            return response()->json(['message' => 'Ulasan berhasil dikirim!', 'data' => $rating], 201);

        } catch (\Exception $e) {
            DB::rollBack(); // Batalkan jika ada error
            
            // [PENTING] Kembalikan pesan error asli agar kita tahu penyebabnya
            return response()->json([
                'message' => 'Gagal menyimpan database: ' . $e->getMessage()
            ], 500);
        }
    }
}