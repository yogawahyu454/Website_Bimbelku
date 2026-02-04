<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TeacherAvailability;
use App\Models\Classroom;
use App\Models\Order; // [WAJIB] Tambahkan Model Order
use Illuminate\Support\Facades\Auth;

class TeacherScheduleController extends Controller
{
    /**
     * Mengambil jadwal untuk dashboard guru (Edit Jadwal)
     */
    public function index(Request $request)
    {
        $userId = Auth::id();
        $schedules = TeacherAvailability::where('user_id', $userId)->get();

        $days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
        $formatted = [];

        foreach ($days as $day) {
            $existing = $schedules->firstWhere('day', $day);
            
            $formatted[] = [
                'day' => $day,
                'is_active' => $existing ? $existing->is_active : false,
                'slots' => ($existing && $existing->slots) ? $existing->slots : [],
            ];
        }

        return response()->json($formatted);
    }

    /**
     * Menyimpan/Update jadwal oleh guru
     */
    public function update(Request $request)
    {
        $request->validate([
            'schedules' => 'required|array',
            'schedules.*.day' => 'required|string',
            'schedules.*.is_active' => 'required|boolean',
            'schedules.*.slots' => 'array',
        ]);

        $userId = Auth::id();

        foreach ($request->schedules as $item) {
            TeacherAvailability::updateOrCreate(
                ['user_id' => $userId, 'day' => $item['day']],
                [
                    'is_active' => $item['is_active'],
                    'slots' => $item['slots'] ?? [],
                ]
            );
        }

        return response()->json(['message' => 'Jadwal berhasil disimpan!']);
    }

    /**
     * [FIXED] Mengambil jadwal PUBLIK untuk murid (Booking)
     * Sekarang membaca data dari ORDER SNAPSHOT karena tabel Classroom tidak punya kolom schedules.
     */
    public function getPublicSchedule($teacherId)
    {
        // 1. Ambil Ketersediaan Guru (Slot yang dibuka guru)
        $availabilities = TeacherAvailability::where('user_id', $teacherId)->get();

        // 2. Logika Cek Booking (Anti-Bentrok)
        $bookedLookup = [];

        // Ambil semua order yang aktif (Pending, Paid, dll) kecuali Cancelled
        $orders = Order::where('status', '!=', 'cancelled')->get();

        foreach ($orders as $order) {
            // Decode JSON Snapshot
            $details = json_decode($order->class_details_snapshot, true);

            // Validasi: Apakah order ini milik guru yang sedang dilihat?
            if (!isset($details['teacher_id']) || (int)$details['teacher_id'] !== (int)$teacherId) {
                continue;
            }

            // Cek Status: Apakah slot harus dikunci?
            $shouldLock = false;

            if ($order->status === 'pending') {
                // Order Pending = Booking sementara -> KUNCI
                $shouldLock = true;
            } 
            elseif (in_array($order->status, ['success', 'paid', 'settled', 'capture'])) {
                // Order Lunas = Cek Status Kelas
                if ($order->classroom_id) {
                    $classroom = Classroom::find($order->classroom_id);
                    // Jika kelas masih "Open" (Berjalan) -> KUNCI
                    if ($classroom && $classroom->status === 'Open') {
                        $shouldLock = true;
                    }
                } else {
                    // Lunas tapi belum jadi kelas -> KUNCI
                    $shouldLock = true;
                }
            }

            // Jika harus dikunci, masukkan jadwal dari JSON ke Lookup Array
            if ($shouldLock) {
                // A. Multi Schedule (Array)
                if (isset($details['schedules']) && is_array($details['schedules'])) {
                    foreach ($details['schedules'] as $s) {
                        $this->markBooked($bookedLookup, $s['day'] ?? '', $s['time'] ?? '');
                    }
                }
                // B. Single Schedule (Legacy)
                elseif (isset($details['schedule_day']) && isset($details['schedule_time'])) {
                    $this->markBooked($bookedLookup, $details['schedule_day'], $details['schedule_time']);
                }
            }
        }

        // 3. Build Response (Gabungkan Availability Guru dengan Status Booked)
        $days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
        $formatted = [];

        foreach ($days as $day) {
            $existing = $availabilities->firstWhere('day', $day);
            
            $slotsWithStatus = [];
            
            if ($existing && $existing->slots && $existing->is_active) {
                foreach ($existing->slots as $time) {
                    // Normalisasi jam dari availability guru (misal: "07:00")
                    $cleanTime = substr($time, 0, 5);
                    if(strlen($cleanTime) === 4) $cleanTime = '0' . $cleanTime;

                    // Buat Key pencarian: "Senin-07:00"
                    $key = ucfirst(strtolower($day)) . '-' . $cleanTime;
                    
                    // Cek apakah ada di daftar booking
                    $isBooked = isset($bookedLookup[$key]);
                    
                    $slotsWithStatus[] = [
                        'time' => $cleanTime, 
                        'is_booked' => $isBooked
                    ];
                }
            }

            $formatted[] = [
                'day' => $day,
                'is_active' => $existing ? (bool)$existing->is_active : false,
                'slots' => $slotsWithStatus,
            ];
        }

        return response()->json($formatted);
    }

    // Helper: Normalisasi Key untuk Lookup
    private function markBooked(&$lookup, $day, $time) {
        if (!$day || !$time) return;

        // Normalisasi Hari: (senin -> Senin)
        $cleanDay = ucfirst(strtolower(trim($day))); 
        
        // Normalisasi Jam: Ambil 5 karakter pertama (07:00:00 -> 07:00)
        $cleanTime = substr(trim($time), 0, 5);
        // Tambahkan 0 di depan jika format '7:00' -> '07:00'
        if(strlen($cleanTime) === 4) $cleanTime = '0' . $cleanTime;

        $key = $cleanDay . '-' . $cleanTime;
        $lookup[$key] = true;
    }
}