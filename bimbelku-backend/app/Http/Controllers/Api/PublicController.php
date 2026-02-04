<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Order;
use App\Models\Classroom;
use Carbon\Carbon;

class PublicController extends Controller
{
    // =========================================================================
    // 1. AMBIL DAFTAR GURU (SUMBER: TEACHER_PROFILES)
    // =========================================================================
    public function getTutors(Request $request)
    {
        // Eager Loading teacherProfile (Karena lokasi ada di sini)
        $query = User::with(['teacherProfile', 'subjects'])
                     ->where('role', 'teacher')
                     ->where('status', 'active'); 
                     
        // A. PENCARIAN KEYWORD (Nama / Mapel / Kota di Profil)
        if ($request->filled('q')) {
            $search = trim($request->q);
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhereHas('subjects', function($sub) use ($search) {
                      $sub->where('name', 'like', "%{$search}%");
                  })
                  // [FIX] Cari langsung di kolom 'location' pada tabel teacher_profiles
                  ->orWhereHas('teacherProfile', function($prof) use ($search) {
                      $prof->where('location', 'like', "%{$search}%");
                  });
            });
        }

        // B. FILTER KATEGORI (Metode Belajar)
        if ($request->filled('category') && $request->category !== 'Semua') {
            if ($request->category === 'Online') {
                $query->whereHas('subjects', function($q) { $q->where('is_online', true); });
            } elseif ($request->category === 'Offline') {
                $query->whereHas('subjects', function($q) { $q->where('is_offline', true); });
            }
        }

        // C. FILTER LOKASI (Dropdown) - SEKARANG CEK KE TEACHER_PROFILES
        if ($request->filled('location') && $request->location !== 'Semua') {
            $city = trim($request->location);
            $query->whereHas('teacherProfile', function($prof) use ($city) {
                $prof->where('location', 'like', "%{$city}%");
            });
        }

        // Eksekusi Query
        $tutors = $query->take(50)->get();

        // --- FORMAT DATA UNTUK FRONTEND ---
        $formatted = $tutors->map(function($user) {
            $profile = $user->teacherProfile;
            
            // [FIX FINAL] AMBIL LANGSUNG DARI KOLOM LOCATION DI TABEL PROFIL
            // Jika kosong, default ke 'Seluruh Indonesia'
            $realLocation = $profile->location ?? 'Seluruh Indonesia';

            // Cari harga terendah untuk tampilan "Mulai dari..."
            $prices = [];
            foreach($user->subjects as $sub) {
                if($sub->price_online_4 > 0) $prices[] = $sub->price_online_4;
                if($sub->price_offline_4 > 0) $prices[] = $sub->price_offline_4;
            }
            $minPrice = !empty($prices) ? min($prices) : 0;

            // Cek ketersediaan metode
            $hasOnline = $user->subjects->contains('is_online', true);
            $hasOffline = $user->subjects->contains('is_offline', true);

            return [
                'id' => $user->id,
                'name' => $user->name,
                'title' => $profile->title ?? 'Guru Privat',
                'avatar' => ($profile && $profile->photo) ? asset('storage/' . $profile->photo) : null,
                'startingPrice' => $minPrice,
                'location' => $realLocation, // <--- INI PASTI MUNCUL SESUAI INPUT PROFIL (Surakarta, dll)
                'rating' => 5.0, 
                'reviewCount' => 10,
                'bioShort' => \Illuminate\Support\Str::limit($profile->bio ?? 'Guru siap membantu.', 80),
                'subjects' => $user->subjects->pluck('name'),
                'isOnline' => $hasOnline, 
                'isOffline' => $hasOffline,
            ];
        });

        return response()->json($formatted);
    }

    // =========================================================================
    // 2. DETAIL GURU (FULL INFO)
    // =========================================================================
    public function getTutorDetail($id)
    {
        $user = User::with(['teacherProfile', 'subjects', 'availabilities'])
                    ->where('role', 'teacher')->where('id', $id)->first();

        if (!$user) return response()->json(['message' => 'Guru tidak ditemukan.'], 404);

        $profile = $user->teacherProfile;
        
        // Ambil lokasi dari profil juga agar konsisten
        $locName = $profile->location ?? 'Seluruh Indonesia';

        $data = [
            'id' => $user->id,
            'name' => $user->name,
            'profile' => [
                'title' => $profile->title ?? '-',
                'bio' => $profile->bio ?? '-',
                'photo_url' => ($profile && $profile->photo) ? asset('storage/' . $profile->photo) : null,
            ],
            'title' => $profile->title ?? '-',
            'avatar' => ($profile && $profile->photo) ? asset('storage/' . $profile->photo) : null,
            'coverImage' => $profile->cover ? asset('storage/' . $profile->cover) : null,
            'location' => $locName,
            'rating' => 5.0,
            'reviewCount' => 5,
            'about' => $profile->bio ?? '-',
            'experience' => $profile->experience ?? 1,
            'products' => $user->subjects->map(function($sub) {
                return [
                    'id' => $sub->id,
                    'name' => $sub->name,
                    'is_online' => $sub->is_online ?? true,
                    'is_offline' => $sub->is_offline ?? true,
                    // Harga Paket Privat
                    'price_online_4' => $sub->price_online_4 ?? 0,
                    'price_online_8' => $sub->price_online_8 ?? 0,
                    'price_online_12' => $sub->price_online_12 ?? 0,
                    'price_offline_4' => $sub->price_offline_4 ?? 0,
                    'price_offline_8' => $sub->price_offline_8 ?? 0,
                    'price_offline_12' => $sub->price_offline_12 ?? 0,
                    // Harga Paket Grup
                    'price_online_group_4' => $sub->price_online_group_4 ?? 0,
                    'price_online_group_8' => $sub->price_online_group_8 ?? 0,
                    'price_online_group_12' => $sub->price_online_group_12 ?? 0,
                    'price_offline_group_4' => $sub->price_offline_group_4 ?? 0,
                    'price_offline_group_8' => $sub->price_offline_group_8 ?? 0,
                    'price_offline_group_12' => $sub->price_offline_group_12 ?? 0,
                    // Harga Eceran (Opsional)
                    'price_online_private' => $sub->price_online_private ?? 0,
                    'price_online_group' => $sub->price_online_group ?? 0,
                    'price_offline_private' => $sub->price_offline_private ?? 0,
                    'price_offline_group' => $sub->price_offline_group ?? 0,
                ];
            }),
        ];

        return response()->json($data);
    }

    // =========================================================================
    // 3. CEK JADWAL (UNTUK MENGHITAMKAN JAM YANG SUDAH DIBOOKING)
    // =========================================================================
    public function getSchedule($id)
    {
        $days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
        $timeSlots = ['07:00', '10:00', '13:00', '17:00', '19:00']; 
        $bookedSlots = []; 

        // Ambil order yang aktif
        $orders = Order::where('status', '!=', 'cancelled')->get();

        foreach ($orders as $order) {
            $details = json_decode($order->class_details_snapshot, true);
            // Pastikan order milik guru ini
            if (!isset($details['teacher_id']) || (int)$details['teacher_id'] !== (int)$id) continue;

            $shouldLock = false;
            // Jika Pending, kunci slotnya
            if ($order->status === 'pending') {
                $shouldLock = true;
            } 
            // Jika Paid/Success, cek apakah kelasnya masih Open
            elseif (in_array($order->status, ['success', 'paid', 'settled', 'capture'])) {
                if ($order->classroom_id) {
                    $classroom = Classroom::find($order->classroom_id);
                    if ($classroom && $classroom->status === 'Open') $shouldLock = true;
                } else {
                    $shouldLock = true; // Safety jika classroom belum terbuat
                }
            }

            if ($shouldLock) {
                // Cek tipe jadwal (Multi vs Single)
                if (isset($details['schedules']) && is_array($details['schedules'])) {
                    foreach ($details['schedules'] as $s) {
                        $this->markBooked($bookedSlots, $s['day'] ?? '', $s['time'] ?? '');
                    }
                } elseif (isset($details['schedule_day']) && isset($details['schedule_time'])) {
                    $this->markBooked($bookedSlots, $details['schedule_day'], $details['schedule_time']);
                }
            }
        }

        // Build Response Struktur Jadwal
        $scheduleData = [];
        foreach ($days as $day) {
            $slots = [];
            foreach ($timeSlots as $time) {
                $key = $day . '-' . $time;
                $isBooked = isset($bookedSlots[$key]);

                $slots[] = [
                    'time' => $time,
                    'is_booked' => $isBooked 
                ];
            }
            $scheduleData[] = ['day' => $day, 'is_active' => true, 'slots' => $slots];
        }

        return response()->json($scheduleData);
    }

    // Helper: Normalisasi Key Booking
    private function markBooked(&$slots, $day, $time) {
        if (!$day || !$time) return;
        
        $cleanDay = ucfirst(strtolower(trim($day))); 
        $cleanTime = substr(trim($time), 0, 5);
        if(strlen($cleanTime) === 4) $cleanTime = '0' . $cleanTime;

        $key = $cleanDay . '-' . $cleanTime;
        $slots[$key] = true;
    }

    // =========================================================================
    // 4. FOOTER SETTINGS (ALAMAT & SOSMED)
    // =========================================================================
    public function getFooterSettings()
    {
        try {
            $settings = \App\Models\Setting::whereIn('key', [
                'footer_address', 'footer_phone', 'footer_email', 'footer_ig', 'footer_tiktok'
            ])->pluck('value', 'key');
            return response()->json($settings);
        } catch (\Exception $e) { return response()->json([]); }
    }
}