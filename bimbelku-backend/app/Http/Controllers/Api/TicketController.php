<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Models\Ticket;
use App\Models\TicketReply;

class TicketController extends Controller
{
    // ==========================================
    // 1. DATA TIKET
    // ==========================================

    // Get Tiket Saya (Guru/Murid)
    public function myTickets()
    {
        $tickets = Ticket::where('user_id', Auth::id())
                    ->with(['replies' => function($q) {
                        $q->latest()->limit(1); // Ambil chat terakhir untuk preview
                    }])
                    ->orderBy('created_at', 'desc')
                    ->get();
        return response()->json($tickets);
    }

    // Get Semua Tiket (Admin)
    public function index()
    {
        $tickets = Ticket::with(['user', 'replies' => function($q) {
                        $q->latest()->limit(1);
                    }])
                    ->orderByRaw("FIELD(status, 'open', 'closed')") // Open duluan
                    ->orderBy('updated_at', 'desc')
                    ->get();
        return response()->json($tickets);
    }

    // Get Detail Chat (Isi Percakapan)
    public function show($id)
    {
        $ticket = Ticket::with(['user', 'replies.user'])->findOrFail($id);
        
        // Security: Jika bukan admin, pastikan tiket ini punya dia
        $user = Auth::user();
        if ($user->role !== 'admin' && $ticket->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($ticket);
    }

    // ==========================================
    // 2. AKSI (KIRIM, BALAS, TUTUP)
    // ==========================================

    // Buat Tiket Baru (Start Chat)
    public function store(Request $request)
    {
        $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
            'image'   => 'nullable|image|max:5120'
        ]);

        DB::beginTransaction();
        try {
            // 1. Buat Header Tiket
            $ticket = Ticket::create([
                'user_id' => Auth::id(),
                'subject' => $request->subject,
                'status'  => 'open'
            ]);

            // 2. Simpan Gambar jika ada
            $path = null;
            if ($request->hasFile('image')) {
                $path = $request->file('image')->store('ticket_attachments', 'public');
            }

            // 3. Buat Chat Pertama
            TicketReply::create([
                'ticket_id' => $ticket->id,
                'user_id'   => Auth::id(),
                'message'   => $request->message,
                'attachment'=> $path
            ]);

            DB::commit();
            return response()->json(['message' => 'Tiket berhasil dibuat!']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal membuat tiket.'], 500);
        }
    }

    // Kirim Balasan (Reply Chat)
    public function reply(Request $request, $id)
    {
        $request->validate([
            'message' => 'required|string',
            'image'   => 'nullable|image|max:5120'
        ]);

        $ticket = Ticket::findOrFail($id);

        if ($ticket->status === 'closed') {
            return response()->json(['message' => 'Tiket ini sudah ditutup.'], 400);
        }

        $path = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('ticket_attachments', 'public');
        }

        TicketReply::create([
            'ticket_id' => $id,
            'user_id'   => Auth::id(),
            'message'   => $request->message,
            'attachment'=> $path
        ]);

        // Update timestamp tiket biar naik ke atas
        $ticket->touch(); 

        return response()->json(['message' => 'Pesan terkirim']);
    }

    // Tutup Sesi (Admin Only)
    public function close($id)
    {
        $ticket = Ticket::findOrFail($id);
        $ticket->status = 'closed';
        $ticket->save();

        return response()->json(['message' => 'Sesi chat selesai.']);
    }
}