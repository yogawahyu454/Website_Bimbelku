<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Classroom;
use Carbon\Carbon;

class AdminClassController extends Controller
{
    // 1. LIST SEMUA KELAS (Ringkasan)
    public function index(Request $request)
    {
        $query = Classroom::with(['teacher', 'students', 'sessions'])
                    ->orderBy('created_at', 'desc');

        // Filter search sederhana
        if ($request->has('search')) {
            $search = $request->search;
            $query->where('title', 'like', "%{$search}%")
                  ->orWhere('subject', 'like', "%{$search}%")
                  ->orWhereHas('teacher', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  });
        }

        $classes = $query->get();

        $formatted = $classes->map(function($c) {
            // Hitung Progress
            $totalSessions = $c->sessions->count();
            $completedSessions = $c->sessions->where('is_completed', true)->count();
            $progress = $totalSessions > 0 ? round(($completedSessions / $totalSessions) * 100) : 0;

            return [
                'id' => $c->id,
                'title' => $c->title,
                'subject' => $c->subject,
                'type' => $c->type, // Privat / Grup
                'method' => $c->method, // Online / Offline
                'status' => $c->status, // Open / Active / Finished
                'teacher_name' => $c->teacher->name ?? 'Unknown',
                'student_count' => $c->students->count(),
                'total_sessions' => $totalSessions,
                'completed_sessions' => $completedSessions,
                'progress' => $progress,
                'created_at' => $c->created_at->format('d M Y'),
            ];
        });

        return response()->json($formatted);
    }

    // 2. DETAIL KELAS (Deep Dive)
    public function show($id)
    {
        $class = Classroom::with(['teacher.teacherProfile', 'students', 'sessions', 'location'])->find($id);

        if (!$class) return response()->json(['message' => 'Kelas tidak ditemukan'], 404);

        // Progress Calculation
        $totalSessions = $class->sessions->count();
        $completedSessions = $class->sessions->where('is_completed', true)->count();
        $progress = $totalSessions > 0 ? round(($completedSessions / $totalSessions) * 100) : 0;

        return response()->json([
            'info' => [
                'id' => $class->id,
                'title' => $class->title,
                'subject' => $class->subject,
                'type' => $class->type,
                'method' => $class->method,
                'status' => $class->status,
                'price' => 0, // Bisa diambil dari order terkait jika perlu
                'progress' => $progress,
                'location' => $class->location->address ?? $class->custom_location_address ?? 'Online',
                'zoom_link' => $class->zoom_link
            ],
            'teacher' => [
                'id' => $class->teacher->id,
                'name' => $class->teacher->name,
                'email' => $class->teacher->email,
                'phone' => $class->teacher->teacherProfile->whatsapp_number ?? '-',
                'photo' => $class->teacher->teacherProfile->photo ? asset('storage/'.$class->teacher->teacherProfile->photo) : null,
            ],
            'students' => $class->students->map(function($s) {
                return [
                    'id' => $s->id,
                    'name' => $s->name,
                    'email' => $s->email,
                    'joined_at' => $s->pivot->joined_at ?? $s->created_at->format('d M Y') // Asumsi pivot table punya timestamps
                ];
            }),
            'sessions' => $class->sessions->map(function($sess) {
                return [
                    'id' => $sess->id,
                    'title' => $sess->title,
                    'date' => $sess->start_time ? Carbon::parse($sess->start_time)->translatedFormat('l, d F Y H:i') : '-',
                    'is_completed' => (bool)$sess->is_completed,
                    'material' => $sess->content ? 'Materi Terisi' : 'Belum ada materi'
                ];
            })
        ]);
    }
}