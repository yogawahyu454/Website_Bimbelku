<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Note;
use Illuminate\Support\Facades\Auth;

class NoteController extends Controller
{
    public function index()
    {
        $notes = Note::where('user_id', Auth::id())
                    ->orderBy('is_pinned', 'desc') // Pinned duluan
                    ->orderBy('updated_at', 'desc')
                    ->get();
        return response()->json($notes);
    }

    public function store(Request $request)
    {
        $request->validate([
            'content' => 'required_without:title', // Minimal isi judul atau konten
        ]);

        // [FIX] Gunakan $request->input() untuk menghindari konflik dengan protected property $content
        $note = Note::create([
            'user_id' => Auth::id(),
            'title'   => $request->input('title'),
            'content' => $request->input('content'), // <--- INI PERBAIKANNYA
            'color'   => $request->input('color', 'white'),
            'is_pinned' => $request->input('is_pinned', false),
        ]);

        return response()->json(['message' => 'Catatan disimpan.', 'data' => $note]);
    }

    public function update(Request $request, $id)
    {
        $note = Note::where('user_id', Auth::id())->findOrFail($id);
        
        // Gunakan only() atau input() agar aman
        $note->update([
            'title'   => $request->input('title', $note->title),
            'content' => $request->input('content', $note->content), // <--- INI JUGA PERBAIKANNYA
            'color'   => $request->input('color', $note->color),
            'is_pinned' => $request->input('is_pinned', $note->is_pinned),
        ]);

        return response()->json(['message' => 'Catatan diperbarui.', 'data' => $note]);
    }

    public function destroy($id)
    {
        $note = Note::where('user_id', Auth::id())->findOrFail($id);
        $note->delete();
        return response()->json(['message' => 'Catatan dihapus.']);
    }
}