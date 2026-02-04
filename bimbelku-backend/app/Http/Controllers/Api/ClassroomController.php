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
    // 1. AMBIL KELAS GURU (DENGAN AUTO-JADWAL)
    // ==========================================
    public function index(Request $request)
    {
        $user = $request->user();
        
        $classes = Classroom::where('user_id', $user->id)
                            ->with(['sessions', 'students', 'location']) 
                            ->latest()
                            ->get();

        // Jalankan Penjadwalan Otomatis Setiap Load
        $classes->each(function($cls) {
            $this->injectSchedules($cls);      
            $this->ensureSessionsScheduled($cls); 
        });

        return response()->json($classes);
    }

    // --- HELPER 1: AMBIL DATA JADWAL DARI ORDER ---
    private function injectSchedules($classroom)
    {
        if (!empty($classroom->schedules)) return;

        // Cari Order terkait
        $order = Order::where('classroom_id', $classroom->id)->latest()->first();
        
        // Fallback: Cari by snapshot jika relasi belum ada
        if (!$order) {
            $order = Order::where('class_details_snapshot', 'LIKE', '%"teacher_id":' . $classroom->user_id . '%')
                          ->where('class_details_snapshot', 'LIKE', '%"subject":"' . $classroom->subject . '"%')
                          ->where('status', '!=', 'cancelled')
                          ->latest()
                          ->first();
        }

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

    // --- HELPER 2: ALGORITMA PENJADWALAN (NEXT AVAILABLE DAY) ---
    private function ensureSessionsScheduled($classroom)
    {
        // Hanya jalankan untuk kelas Privat
        if ($classroom->type !== 'Privat') return;
        
        $schedules = $classroom->schedules; 
        if (empty($schedules) || !is_array($schedules)) return;

        // 1. Mapping Hari Indonesia -> English
        $indoToEng = [
            'Senin' => 'Monday', 'Selasa' => 'Tuesday', 'Rabu' => 'Wednesday',
            'Kamis' => 'Thursday', 'Jumat' => 'Friday', 'Sabtu' => 'Saturday', 'Minggu' => 'Sunday'
        ];

        // 2. Siapkan array hari yang dipilih murid untuk pengecekan cepat
        // Contoh: ['Monday' => '07:00', 'Wednesday' => '10:00']
        $targetDays = [];
        foreach($schedules as $sch) {
            if(isset($indoToEng[$sch['day']])) {
                $targetDays[$indoToEng[$sch['day']]] = $sch['time'];
            }
        }

        // 3. Tentukan Start Date (Mulai dari hari ini)
        $currentDate = Carbon::now(); 
        
        // 4. Loop setiap sesi
        foreach ($classroom->sessions as $session) {
            // Jika sesi sudah ditandai selesai (history), jangan ubah tanggalnya
            // Tapi update 'currentDate' agar sesi berikutnya terjadwal SETELAH tanggal sesi ini
            if ($session->is_completed) {
                if ($session->date) $currentDate = Carbon::parse($session->date);
                continue;
            }

            // Jika sesi sudah punya tanggal masa depan, kita bisa skip atau force update.
            // Di sini kita pakai logika: jika tanggalnya tidak cocok dengan jadwal, kita update.
            
            $foundDate = null;
            $foundTime = null;

            // Cari hari berikutnya yang cocok (Loop 1 sampai 30 hari ke depan)
            for ($i = 1; $i <= 30; $i++) {
                $checkDate = $currentDate->copy()->addDays(1); // Cek Besok
                $dayName = $checkDate->format('l'); // 'Monday'

                // Apakah hari ini ada di jadwal pilihan murid?
                if (array_key_exists($dayName, $targetDays)) {
                    $foundDate = $checkDate;
                    $foundTime = $targetDays[$dayName];
                    break; // Ketemu!
                }
                
                // Lanjut cek hari lusa
                $currentDate->addDay();
            }

            if ($foundDate) {
                // Update Sesi dengan tanggal yang benar
                $session->update([
                    'date' => $foundDate->format('Y-m-d'),
                    'time' => $foundTime
                ]);

                // Update anchor date ke tanggal sesi ini, agar loop berikutnya mulai cari DARI SINI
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
            // [FIX] Inject Jadwal untuk Murid juga
            $this->injectSchedules($cls);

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

                // [FIX] Pastikan schedules terkirim
                'schedules' => $cls->schedules, 
                
                'location_name'    => $cls->location->name ?? 'Lokasi Belum Diatur',
                'location_address' => $cls->location->address ?? '-',
                'location_city'    => $cls->location->city ?? '-',
                'maps_link'        => $cls->location->maps_link ?? null,
                'location_image'   => $cls->location->image ? asset('storage/' . $cls->location->image) : null,

                'sessions' => $cls->sessions
            ];
        });

        return response()->json($data);
    }
}