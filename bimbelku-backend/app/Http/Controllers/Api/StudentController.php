<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Classroom;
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

    // API Dashboard Murid
    public function getMyClasses()
    {
        $user = Auth::user();
        
        try {
            $classes = $user->enrolledClasses()
                            ->with(['teacher.teacherProfile', 'sessions', 'location'])
                            ->orderBy('created_at', 'desc')
                            ->get();

            $formatted = $classes->map(function($c) {
                
                // 1. Data Guru (Safe Access)
                $mentorName = data_get($c, 'teacher.name', 'Guru Pengajar');
                $mentorAvatar = data_get($c, 'teacher.teacherProfile.photo');
                $waNumber = data_get($c, 'teacher.teacherProfile.whatsapp_number');

                // 2. [LOGIKA PINTAR] JADWAL RUTIN (SIDEBAR)
                // Ambil jadwal dari Sesi yang sudah terbentuk, biar akurat sesuai pilihan murid
                $schedulesArray = [];
                
                if ($c->sessions && $c->sessions->count() > 0) {
                    $foundSchedules = [];
                    $mapDay = [
                        'Monday' => 'Senin', 'Tuesday' => 'Selasa', 'Wednesday' => 'Rabu',
                        'Thursday' => 'Kamis', 'Friday' => 'Jumat', 'Saturday' => 'Sabtu', 'Sunday' => 'Minggu'
                    ];

                    foreach ($c->sessions as $sess) {
                        // Cek jika sesi punya tanggal
                        if (!empty($sess->start_time)) {
                            $dt = ($sess->start_time instanceof \Carbon\Carbon) 
                                ? $sess->start_time 
                                : Carbon::parse($sess->start_time);
                            
                            $engDay = $dt->format('l'); // Monday
                            $indoDay = $mapDay[$engDay] ?? $engDay;
                            $timeStr = $dt->format('H:i');

                            // Buat key unik biar gak duplikat (Senin-10:00)
                            $key = $indoDay . '-' . $timeStr;
                            if (!isset($foundSchedules[$key])) {
                                $foundSchedules[$key] = ['day' => $indoDay, 'time' => $timeStr];
                            }
                        }
                    }
                    // Reset array keys
                    $schedulesArray = array_values($foundSchedules);
                }

                // FALLBACK: Jika jadwal dari sesi kosong (misal Grup baru belum ada tanggal), pakai data kolom legacy
                if (empty($schedulesArray) && $c->day && $c->time) {
                    $schedulesArray[] = ['day' => $c->day, 'time' => $c->time];
                }

                // 3. Progress
                $totalSessions = $c->sessions ? $c->sessions->count() : 0;
                $completedSessions = $c->sessions ? $c->sessions->where('is_completed', true)->count() : 0;
                $progress = $totalSessions > 0 ? round(($completedSessions / $totalSessions) * 100) : 0;

                // 4. NEXT SESSION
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

                // 5. MAPPING SESI UTAMA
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

                $locName = data_get($c, 'location.name');
                $locAddress = data_get($c, 'location.address');
                $locMaps = data_get($c, 'location.maps_link');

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
                    'total_sessions' => $totalSessions, 
                    'schedules' => $schedulesArray, 
                    'next_session' => $nextSession,
                    'location_name' => $locName,
                    'location_address' => $locAddress,
                    'maps_link' => $locMaps,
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
}