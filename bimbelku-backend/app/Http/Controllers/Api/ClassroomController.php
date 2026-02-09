<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Classroom;
use App\Models\ClassSession;
use App\Models\Order;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class ClassroomController extends Controller
{
    // ==========================================
    // 1. AMBIL KELAS GURU (DENGAN AUTO-JADWAL & LOKASI)
    // ==========================================
    public function index(Request $request)
    {
        $user = $request->user();
        
        $classes = Classroom::where('user_id', $user->id)
                            ->with(['sessions', 'students', 'location']) 
                            ->latest()
                            ->get();

        // Inject Data Tambahan (Jadwal & Lokasi Cerdas)
        $classes->each(function($cls) {
            $order = $this->findRelatedOrder($cls);
            
            // 1. Inject Jadwal
            $this->injectSchedules($cls, $order);      
            $this->ensureSessionsScheduled($cls); 

            // 2. Inject Lokasi (Database vs Rumah Siswa)
            $locData = $this->getLocationData($cls, $order);
            $cls->setAttribute('location_name', $locData['name']);
            $cls->setAttribute('location_address', $locData['address']);
            $cls->setAttribute('maps_link', $locData['maps_link']);
        });

        return response()->json($classes);
    }

    // --- HELPER: CARI ORDER TERKAIT ---
    private function findRelatedOrder($classroom)
    {
        // 1. Cari via relasi langsung
        $order = Order::where('classroom_id', $classroom->id)->latest()->first();
        
        // 2. Fallback via Snapshot (Jika relasi belum terbentuk sempurna)
        if (!$order) {
            $order = Order::where('class_details_snapshot', 'LIKE', '%"teacher_id":' . $classroom->user_id . '%')
                          ->where('class_details_snapshot', 'LIKE', '%"subject":"' . $classroom->subject . '"%')
                          ->where('status', '!=', 'cancelled')
                          ->latest()
                          ->first();
        }
        return $order;
    }

    // --- HELPER: AMBIL DATA LOKASI (DATABASE VS SNAPSHOT) ---
    private function getLocationData($classroom, $order)
    {
        // A. Cek Snapshot Order (Prioritas untuk "Rumah Siswa")
        if ($order) {
            $snap = json_decode($order->class_details_snapshot, true);
            
            // Jika tipe lokasi di snapshot adalah 'student_home'
            if (isset($snap['location']['type']) && $snap['location']['type'] === 'student_home') {
                
                // Coba ambil maps_link dari snapshot (Untuk Order Baru)
                $mapsLink = $snap['location']['maps_link'] ?? null;

                // [FIX] Fallback: Jika tidak ada di snapshot (Order Lama), ambil dari Profil Siswa
                if (!$mapsLink) {
                    $student = $classroom->students->first(); 
                    if ($student) {
                        $mapsLink = $student->maps_link;
                    }
                }

                return [
                    'name'      => $snap['location']['name'] ?? 'Rumah Siswa', 
                    'address'   => $snap['location']['address'] ?? '-',
                    'maps_link' => $mapsLink
                ];
            }

            // Jika tipe lokasi adalah 'teacher_location' (tapi via snapshot)
            if (isset($snap['location']['type']) && $snap['location']['type'] === 'teacher_location') {
                 return [
                    'name'      => $snap['location']['name'],
                    'address'   => $snap['location']['address'],
                    'maps_link' => $snap['location']['maps_link'] ?? null
                ];
            }
        }

        // B. Cek Relasi Database (Lokasi Guru)
        if ($classroom->location) {
            return [
                'name'      => $classroom->location->name,
                'address'   => $classroom->location->address,
                'maps_link' => $classroom->location->maps_link
            ];
        }

        // C. Default (Belum Diatur / Online)
        return [
            'name'      => $classroom->method === 'online' ? 'Online Class' : 'Lokasi Belum Diatur',
            'address'   => $classroom->method === 'online' ? 'Via Zoom/Meet' : '-',
            'maps_link' => null
        ];
    }

    // --- HELPER: INJECT JADWAL ---
    private function injectSchedules($classroom, $order)
    {
        if (!empty($classroom->schedules)) return;

        if ($order) {
            $snap = json_decode($order->class_details_snapshot, true);
            
            if (isset($snap['schedules']) && is_array($snap['schedules'])) {
                $classroom->schedules = $snap['schedules'];
            } 
            elseif (isset($snap['schedule_day'])) {
                $classroom->schedules = [[
                    'day' => $snap['schedule_day'], 
                    'time' => $snap['schedule_time']
                ]];
            }
        }
    }

    // --- HELPER: AUTO-SCHEDULE (NEXT AVAILABLE DAY) ---
    private function ensureSessionsScheduled($classroom)
    {
        if ($classroom->type !== 'Privat') return;
        
        $schedules = $classroom->schedules; 
        if (empty($schedules) || !is_array($schedules)) return;

        $indoToEng = [
            'Senin' => 'Monday', 'Selasa' => 'Tuesday', 'Rabu' => 'Wednesday',
            'Kamis' => 'Thursday', 'Jumat' => 'Friday', 'Sabtu' => 'Saturday', 'Minggu' => 'Sunday'
        ];

        $targetDays = [];
        foreach($schedules as $sch) {
            if(isset($indoToEng[$sch['day']])) {
                $targetDays[$indoToEng[$sch['day']]] = $sch['time'];
            }
        }

        $currentDate = Carbon::now(); 
        
        foreach ($classroom->sessions as $session) {
            if ($session->is_completed) {
                if ($session->date) $currentDate = Carbon::parse($session->date);
                continue;
            }

            $foundDate = null;
            $foundTime = null;

            for ($i = 1; $i <= 30; $i++) {
                $checkDate = $currentDate->copy()->addDays(1); 
                $dayName = $checkDate->format('l'); 

                if (array_key_exists($dayName, $targetDays)) {
                    $foundDate = $checkDate;
                    $foundTime = $targetDays[$dayName];
                    break; 
                }
                $currentDate->addDay();
            }

            if ($foundDate) {
                $session->update([
                    'date' => $foundDate->format('Y-m-d'),
                    'time' => $foundTime
                ]);
                $currentDate = $foundDate;
            }
        }
    }

    // 2. BUAT KELAS BARU (MANUAL TEACHER)
    public function store(Request $request)
    {
        $user = $request->user();
        $request->validate(['subject' => 'required|string']);

        $existingClass = Classroom::where('user_id', $user->id)
            ->where('subject', $request->subject)
            ->where('type', 'Grup') 
            ->where('status', 'Open')
            ->first();

        if ($existingClass) {
            return response()->json(['message' => 'Kelas Grup ini sudah ada!', 'data' => $existingClass], 422); 
        }

        $themes = ["from-blue-600 to-indigo-700", "from-purple-600 to-pink-600", "from-orange-500 to-red-600"];
        
        $classroom = Classroom::create([
            'user_id' => $user->id,
            'title' => "{$request->subject} - {$user->name} (Grup)",
            'subject' => $request->subject,
            'type' => 'Grup', 
            'theme' => $themes[array_rand($themes)],
            'status' => 'Open',
            'method' => 'online'
        ]);

        for ($i = 1; $i <= 4; $i++) {
            $classroom->sessions()->create(['title' => "Pertemuan $i"]);
        }

        return response()->json($classroom->load(['sessions']));
    }

    // 3. UPDATE KELAS
    public function update(Request $request, $id)
    {
        $classroom = Classroom::where('user_id', $request->user()->id)->findOrFail($id);
        $classroom->update($request->only(['title', 'subject', 'status', 'theme', 'method']));
        return response()->json($classroom);
    }

    // 4. DELETE KELAS
    public function destroy(Request $request, $id)
    {
        $classroom = Classroom::where('user_id', $request->user()->id)->findOrFail($id);
        $classroom->sessions->each(fn($s) => $s->pdf_url && Storage::disk('public')->delete($s->pdf_url));
        $classroom->delete();
        return response()->json(['message' => 'Kelas dihapus']);
    }

    // 5. UPDATE SESI
    public function updateSession(Request $request, $sessionId)
    {
        $session = ClassSession::whereHas('classroom', function($q) use ($request) {
            $q->where('user_id', $request->user()->id);
        })->findOrFail($sessionId);

        $data = $request->only(['title', 'content', 'date', 'time', 'meet_link', 'is_completed']);

        if ($request->hasFile('file')) {
            if ($session->pdf_url) Storage::disk('public')->delete($session->pdf_url);
            $path = $request->file('file')->storeAs('class_materials', time().'_'.$request->file('file')->getClientOriginalName(), 'public');
            $data['pdf_url'] = $path; 
        }

        $session->update($data);
        return response()->json($session);
    }

    // 6. RESET & KICK
    public function resetClass(Request $request, $id) {
        $c = Classroom::where('user_id', $request->user()->id)->findOrFail($id);
        $c->students()->detach();
        $c->sessions()->update(['is_completed' => false]);
        return response()->json($c->load('sessions', 'students'));
    }

    public function removeStudent(Request $request, $classId, $studentId) {
        Classroom::where('user_id', $request->user()->id)->findOrFail($classId)->students()->detach($studentId);
        return response()->json(['message' => 'Siswa dikeluarkan.']);
    }

    // ==========================================
    // 7. INDEX KHUSUS MURID (MY CLASSES)
    // ==========================================
    public function studentIndex(Request $request)
    {
        $user = $request->user();

        $classes = Classroom::whereHas('students', fn($q) => $q->where('users.id', $user->id))
                    ->with(['teacher.teacherProfile', 'location', 'sessions' => fn($q) => $q->orderBy('date', 'asc')->orderBy('id', 'asc')]) 
                    ->orderBy('created_at', 'desc')
                    ->get();

        $data = $classes->map(function($cls) use ($user) {
            $order = $this->findRelatedOrder($cls);
            
            // 1. Inject Jadwal
            $this->injectSchedules($cls, $order);

            // 2. Ambil Lokasi (Cerdas)
            $locData = $this->getLocationData($cls, $order);

            return [
                'id' => $cls->id,
                'title' => $cls->title,
                'subject' => $cls->subject,
                'method' => $cls->method ?? 'online', 
                'theme' => $cls->theme ?? 'from-blue-600 to-indigo-700',
                'mentor' => $cls->teacher ? $cls->teacher->name : 'Guru',
                'mentor_avatar' => $cls->teacher->teacherProfile->avatar ?? null,
                'teacher_whatsapp' => $cls->teacher->teacherProfile->whatsapp_number ?? $cls->teacher->teacherProfile->phone ?? null,
                
                'progress' => $cls->sessions->count() > 0 ? round(($cls->sessions->where('is_completed', true)->count() / $cls->sessions->count()) * 100) : 0,
                'total_sessions' => $cls->sessions->count(),

                'schedules' => $cls->schedules, 
                
                // [FIX] Menggunakan data lokasi hasil proses (bisa Rumah Siswa / Lokasi Guru)
                'location_name'    => $locData['name'],
                'location_address' => $locData['address'],
                'location_city'    => $cls->location->city ?? '-', // City ambil dari db loc jika ada, atau strip
                'maps_link'        => $locData['maps_link'],
                'location_image'   => $cls->location->image ? asset('storage/' . $cls->location->image) : null,

                'sessions' => $cls->sessions,
                
                // Info Rating
                'is_rated' => $cls->teacher->ratings()->where('student_id', $user->id)->exists()
            ];
        });

        return response()->json($data);
    }
}