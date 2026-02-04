<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use App\Models\TeacherProfile;

class AuthController extends Controller
{
    // --- FITUR REGISTER ---
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role'     => 'required|in:student,teacher',
            // Validasi tambahan khusus guru
            'cv_file'  => 'nullable|file|mimes:pdf|max:5120', // Max 5MB
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 422);
        }

        // [REVISI] Semua pendaftar baru (Guru & Murid) statusnya PENDING
        $status = 'pending'; 

        // 1. Simpan Akun User Utama
        $user = User::create([
            'name'        => $request->name,
            'email'       => $request->email,
            'password'    => Hash::make($request->password),
            'role'        => $request->role,
            'status'      => $status,
            'school_name' => $request->school_name ?? null, 
            'grade'       => $request->grade ?? null,       
        ]);

        // 2. JIKA DIA GURU -> Simpan Detail Profilnya
        if ($request->role === 'teacher') {
            
            // Upload File CV (Jika ada)
            $cvPath = null;
            if ($request->hasFile('cv_file')) {
                $cvPath = $request->file('cv_file')->store('cv_files', 'public');
            }

            TeacherProfile::create([
                'user_id'         => $user->id,
                'expertise'       => $request->expertise,       
                'linkedin'        => $request->linkedin,        
                'teaching_method' => $request->teaching_method, 
                'cv_file'         => $cvPath,                   
            ]);
        }

        return response()->json([
            'message' => 'Registrasi berhasil. Mohon tunggu verifikasi Admin untuk login.',
            'user'    => $user
        ], 201);
    }

    // --- FITUR LOGIN ---
    public function login(Request $request)
    {
        // 1. Validasi Input
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // 2. Cari User berdasarkan Email
        $user = User::where('email', $request->email)->first();

        // 3. Cek Password
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Email atau password salah.'], 401);
        }

        // 4. CEK STATUS (Fitur Keamanan)
        
        // A. Cek User Banned (Semua Role)
        if ($user->status === 'banned') {
            return response()->json(['message' => 'Akun Anda telah DIBLOKIR oleh Admin.'], 403);
        }

        // B. Cek Status Pending / Rejected (Untuk Guru DAN Murid)
        // [REVISI] Logika ini sekarang berlaku untuk Student juga
        if (in_array($user->role, ['teacher', 'student'])) {
            if ($user->status === 'pending') {
                return response()->json(['message' => 'Akun sedang dalam proses verifikasi Admin.'], 403);
            }
            if ($user->status === 'rejected') {
                return response()->json(['message' => 'Maaf, pendaftaran akun Anda ditolak.'], 403);
            }
        }

        // 5. Buat Token (Tiket Masuk)
        $token = $user->createToken('auth_token')->plainTextToken;

        // 6. Kirim Balasan Sukses
        return response()->json([
            'message' => 'Login berhasil',
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ]);
    }
}