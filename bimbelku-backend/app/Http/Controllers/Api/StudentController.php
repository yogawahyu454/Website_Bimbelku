<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Classroom;
use App\Models\Rating; 
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class StudentController extends Controller
{
    // Cek Status Order
    public function checkOrderStatus($id)
    {
        $order = Order::find($id);
        if (!$order) { try { $order = Order::where('order_id', $id)->first(); } catch (\Exception $e) {} }
        
        if (!$order) return response()->json(['message' => 'Order tidak ditemukan.'], 404);

        return response()->json([
            'status'   => $order->status,
            'id'       => $order->id,
            'order_id' => $order->order_id,
            'has_proof' => !empty($order->payment_proof) 
        ], 200);
    }

    // API Dashboard Murid (Get Classes)
    public function getMyClasses()
    {
        $user = Auth::user();
        
        try {
            // Ambil kelas dimana user terdaftar sebagai student
            $classes = $user->enrolledClasses()
                            ->with(['teacher.teacherProfile', 'sessions', 'location'])
                            ->orderBy('created_at', 'desc')
                            ->get();

            $formatted = $classes->map(function($c) use ($user) {
                
                // 1. CARI ORDER TERKAIT (Untuk dapat data Lokasi Rumah Siswa)
                $order = $this->findRelatedOrder($c, $user->id);

                // 2. PROSES LOKASI (Logika Cerdas: Snapshot vs Database)
                $locData = $this->getLocationData($c, $order, $user);

                // 3. Data Guru (Safe Access)
                $mentorName = data_get($c, 'teacher.name', 'Guru Pengajar');
                $mentorAvatar = data_get($c, 'teacher.teacherProfile.photo');
                if ($mentorAvatar) {
                    $mentorAvatar = asset('storage/' . $mentorAvatar);
                }
                
                $waNumber = data_get($c, 'teacher.teacherProfile.whatsapp_number');

                // 4. JADWAL RUTIN (SIDEBAR)
                $schedulesArray = [];
                if ($c->sessions && $c->sessions->count() > 0) {
                    $foundSchedules = [];
                    $mapDay = [
                        'Monday' => 'Senin', 'Tuesday' => 'Selasa', 'Wednesday' => 'Rabu',
                        'Thursday' => 'Kamis', 'Friday' => 'Jumat', 'Saturday' => 'Sabtu', 'Sunday' => 'Minggu'
                    ];

                    foreach ($c->sessions as $sess) {
                        if (!empty($sess->start_time)) {
                            $dt = ($sess->start_time instanceof \Carbon\Carbon) 
                                ? $sess->start_time 
                                : Carbon::parse($sess->start_time);
                            
                            $engDay = $dt->format('l');
                            $indoDay = $mapDay[$engDay] ?? $engDay;
                            $timeStr = $dt->format('H:i');

                            $key = $indoDay . '-' . $timeStr;
                            if (!isset($foundSchedules[$key])) {
                                $foundSchedules[$key] = ['day' => $indoDay, 'time' => $timeStr];
                            }
                        }
                    }
                    $schedulesArray = array_values($foundSchedules);
                }

                // Fallback Jadwal dari Snapshot jika sesi belum di-generate
                if (empty($schedulesArray) && $order) {
                    $snap = json_decode($order->class_details_snapshot, true);
                    if (isset($snap['schedules']) && is_array($snap['schedules'])) {
                        $schedulesArray = $snap['schedules'];
                    }
                }

                // 5. Progress
                $totalSessions = $c->sessions ? $c->sessions->count() : 0;
                $completedSessions = $c->sessions ? $c->sessions->where('is_completed', true)->count() : 0;
                $progress = $totalSessions > 0 ? round(($completedSessions / $totalSessions) * 100) : 0;

                // 6. Status Rating
                $isRated = Rating::where('classroom_id', $c->id)
                                 ->where('student_id', $user->id)
                                 ->exists();

                // 7. NEXT SESSION
                $nextSession = null;
                if ($c->sessions && $c->sessions->count() > 0) {
                    $pendingSessions = $c->sessions->where('is_completed', false);

                    if ($c->type === 'Grup') {
                        $nextSessionObj = $pendingSessions->sortBy('id')->first();
                    } else {
                        $nextSessionObj = $pendingSessions->sortBy(function($s) {
                            if (!empty($s->start_time)) {
                                return ($s->start_time instanceof \Carbon\Carbon) ? $s->start_time->timestamp : strtotime($s->start_time);
                            }
                            return 99999999999; 
                        })->first();
                    }
                    
                    if ($nextSessionObj) {
                        $nextSession = [
                            'id' => $nextSessionObj->id,
                            'title' => $nextSessionObj->title,
                            'start_time' => $nextSessionObj->start_time 
                        ];
                    }
                }

                // 8. MAPPING SESI UTAMA
                $mappedSessions = $c->sessions ? $c->sessions->map(function($s) {
                    $dateStr = null;
                    $timeStr = null;

                    if (!empty($s->start_time)) {
                        try {
                            $dt = ($s->start_time instanceof \Carbon\Carbon) ? $s->start_time : Carbon::parse($s->start_time);
                            $dateStr = $dt->format('Y-m-d');
                            $timeStr = $dt->format('H:i');
                        } catch (\Exception $e) {}
                    }
                    elseif (!empty($s->date)) {
                        try {
                            $dateStr = $s->date; 
                            $timeStr = $s->time ? Carbon::parse($s->time)->format('H:i') : null;
                        } catch (\Exception $e) {}
                    }

                    return [
                        'id' => $s->id,
                        'title' => $s->title,
                        'date' => $dateStr, 
                        'time' => $timeStr, 
                        'is_completed' => (bool)$s->is_completed,
                        'content' => $s->content,
                        'meet_link' => $s->meet_link,
                        'pdf_url' => $s->pdf_url 
                    ];
                }) : [];

                return [
                    'id' => $c->id,
                    'title' => $c->title,
                    'subject' => $c->subject,
                    'mentor' => $mentorName,
                    'mentor_avatar' => $mentorAvatar, 
                    'type' => $c->type, 
                    'method' => $c->method,
                    'progress' => $progress,
                    'status' => $c->status,
                    'is_rated' => $isRated,
                    'total_sessions' => $totalSessions, 
                    'schedules' => $schedulesArray, 
                    'next_session' => $nextSession,
                    
                    // [FIX] Data Lokasi Lengkap dari Helper
                    'location_name' => $locData['name'],
                    'location_address' => $locData['address'],
                    'maps_link' => $locData['maps_link'],
                    
                    'teacher_whatsapp' => $waNumber,
                    'theme' => $c->theme ?? 'from-blue-600 to-indigo-700',
                    'sessions' => $mappedSessions
                ];
            });

            return response()->json($formatted);

        } catch (\Exception $e) {
            return response()->json([], 200);
        }
    }

    // =====================================================================
    // HELPER FUNCTIONS (SAMA SEPERTI CLASSROOM CONTROLLER)
    // =====================================================================

    private function findRelatedOrder($classroom, $studentId)
    {
        // 1. Cari Order milik siswa ini untuk kelas ini
        $order = Order::where('classroom_id', $classroom->id)
                      ->where('user_id', $studentId)
                      ->latest()
                      ->first();
        
        // 2. Fallback via Snapshot (Jika relasi ID belum terbentuk)
        if (!$order) {
            $order = Order::where('user_id', $studentId)
                          ->where('class_details_snapshot', 'LIKE', '%"teacher_id":' . $classroom->user_id . '%')
                          ->where('class_details_snapshot', 'LIKE', '%"subject":"' . $classroom->subject . '"%')
                          ->where('status', '!=', 'cancelled')
                          ->latest()
                          ->first();
        }
        return $order;
    }

    private function getLocationData($classroom, $order, $user)
    {
        // A. Cek Snapshot Order (Prioritas untuk "Rumah Siswa")
        if ($order) {
            $snap = json_decode($order->class_details_snapshot, true);
            
            // Jika tipe lokasi adalah RUMAH SISWA
            if (isset($snap['location']['type']) && $snap['location']['type'] === 'student_home') {
                
                // Coba ambil maps_link dari snapshot (Untuk Order Baru)
                $mapsLink = $snap['location']['maps_link'] ?? null;

                // [FIX] Fallback: Jika tidak ada di snapshot (Order Lama), ambil dari Profil Siswa saat ini
                if (!$mapsLink) {
                    $mapsLink = $user->maps_link;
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

        // B. Cek Relasi Database (Lokasi Guru yang diset di kelas)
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
}