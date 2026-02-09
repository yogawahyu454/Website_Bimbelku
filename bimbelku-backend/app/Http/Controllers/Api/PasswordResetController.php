<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Models\User;
use Carbon\Carbon;

class PasswordResetController extends Controller
{
    // 1. KIRIM LINK RESET (Forgot Password)
    public function sendResetLink(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $user = User::where('email', $request->email)->first();

        // Keamanan: Jangan kasih tau kalau email gak ketemu
        if (!$user) {
            return response()->json(['message' => 'Jika email terdaftar, link reset akan dikirim.'], 200);
        }

        // Buat Token
        $token = Str::random(60);

        // Simpan ke DB (Update jika sudah ada, Insert jika belum)
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $request->email],
            [
                'token' => $token, 
                'created_at' => Carbon::now()
            ]
        );

        // Link Frontend (Ganti port 5173 sesuai port frontend react kamu)
        $url = "http://localhost:8080/reset-password?token=" . $token . "&email=" . $request->email;

        // Kirim Email
        try {
            Mail::send('emails.reset_password', ['url' => $url], function ($message) use ($request) {
                $message->to($request->email);
                $message->subject('Reset Password Bimbel Cerdas');
            });
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal mengirim email. Cek konfigurasi SMTP.'], 500);
        }

        return response()->json(['message' => 'Link reset password telah dikirim ke email Anda.']);
    }

    // 2. PROSES UBAH PASSWORD (Reset Password)
    public function reset(Request $request)
    {
        $request->validate([
            'token' => 'required',
            'email' => 'required|email',
            'password' => 'required|min:8|confirmed', // butuh field password_confirmation di frontend
        ]);

        // Cek Token di DB
        $record = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->where('token', $request->token)
            ->first();

        if (!$record) {
            return response()->json(['message' => 'Token tidak valid atau email salah.'], 400);
        }

        // Cek Expired (60 menit)
        if (Carbon::parse($record->created_at)->addMinutes(60)->isPast()) {
            return response()->json(['message' => 'Token sudah kadaluarsa.'], 400);
        }

        // Update Password User
        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->password = Hash::make($request->password);
            $user->save();
        }

        // Hapus Token setelah dipakai
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json(['message' => 'Password berhasil diubah. Silakan login.']);
    }
}