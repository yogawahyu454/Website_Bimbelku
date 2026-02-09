<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AdminSettingController extends Controller
{
    // 1. UPDATE SAMPUL (Hanya Admin)
    public function updateTeacherCover(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048', // Max 2MB
        ]);

        if ($request->hasFile('image')) {
            // Kita simpan dengan nama file yang TETAP (static) agar mudah direplace
            // File akan disimpan di: storage/app/public/settings/global_teacher_cover.jpg
            $path = $request->file('image')->storeAs('settings', 'global_teacher_cover.jpg', 'public');

            return response()->json([
                'message' => 'Sampul Guru berhasil diperbarui!',
                // Tambahkan time() agar browser tidak cache gambar lama
                'url' => asset('storage/' . $path) . '?t=' . time() 
            ]);
        }

        return response()->json(['message' => 'Gagal upload gambar.'], 400);
    }

    // 2. GET SAMPUL (Public / Siapa saja)
    public function getTeacherCover()
    {
        $path = 'settings/global_teacher_cover.jpg';
        
        // Cek apakah admin sudah pernah upload?
        if (Storage::disk('public')->exists($path)) {
            return response()->json(['url' => asset('storage/' . $path)]);
        }
        
        // Jika belum, return default placeholder (bisa ganti link gambar lain)
        return response()->json([
            'url' => 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80'
        ]); 
    }
}