<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class UserController extends Controller
{
    // =================================================
    // GET PROFILE (Ambil Data User Login)
    // Endpoint: GET /api/user
    // =================================================
    public function show(Request $request)
    {
        $user = Auth::user();
        
        // Cek apakah user punya avatar (kolom 'avatar' di tabel users)
        // Jika Anda belum punya kolom 'avatar', nanti saya beri panduan migrasinya di bawah.
        $avatarUrl = $user->avatar ? asset('storage/' . $user->avatar) : null;

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'avatar_url' => $avatarUrl, // Sesuai yang diminta frontend Profile.tsx
        ]);
    }

    // =================================================
    // UPDATE PROFILE (Nama, Foto, Password)
    // Endpoint: PUT /api/user
    // =================================================
    public function update(Request $request)
    {
        $user = Auth::user();

        // 1. Validasi Input
        $request->validate([
            'name' => 'required|string|max:255',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // Max 2MB
            'current_password' => 'nullable|required_with:password',
            'password' => 'nullable|min:8|confirmed', // password_confirmation harus ada
        ]);

        // 2. Update Nama
        $user->name = $request->name;

        // 3. Update Foto Avatar (Jika ada upload)
        if ($request->hasFile('avatar')) {
            // Hapus foto lama jika ada (agar storage tidak penuh)
            if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
                Storage::disk('public')->delete($user->avatar);
            }

            // Simpan foto baru ke folder 'avatars' di storage public
            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar = $path;
        }

        // 4. Update Password (Jika diisi)
        if ($request->filled('password')) {
            // Cek password lama
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'message' => 'Password lama yang Anda masukkan salah.'
                ], 422);
            }
            // Simpan password baru
            $user->password = Hash::make($request->password);
        }

        $user->save();

        return response()->json([
            'message' => 'Profil berhasil diperbarui!',
            'data' => [
                'name' => $user->name,
                'avatar_url' => $user->avatar ? asset('storage/' . $user->avatar) : null,
            ]
        ]);
    }
}