<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\PaymentSetting;
use App\Models\Order;
use App\Models\Classroom;
use App\Models\Payout; 
use App\Models\SocialMedia; 
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB; 
use Carbon\Carbon;

class AdminController extends Controller
{
    // =========================================================================
    // 1. MANAJEMEN GURU (VERIFIKASI & HISTORY)
    // =========================================================================

    public function getPendingTeachers()
    {
        $teachers = User::where('role', 'teacher')
                        ->where('status', 'pending')
                        ->with(['teacherProfile', 'subjects']) 
                        ->orderBy('created_at', 'desc')
                        ->get();

        $formatted = $teachers->map(function($t) {
            $profile = $t->teacherProfile;
            $subjectList = $t->subjects->pluck('name')->implode(', ');
            
            return [
                'id' => $t->id,
                'name' => $t->name,
                'email' => $t->email,
                'status' => $t->status, 
                'created_at' => $t->created_at,
                'skills' => !empty($subjectList) ? $subjectList : ($profile->skills ?? '-'),
                'teaching_method' => $profile->teaching_method ?? '-',
                'about' => $profile->bio ?? '-', 
                'phone' => $profile->phone ?? $profile->whatsapp_number ?? '-',
                'cv_url' => ($profile && $profile->cv_file) ? asset('storage/' . $profile->cv_file) : null,
                'photo_url' => ($profile && $profile->photo) ? asset('storage/' . $profile->photo) : null,
                'teacher_profile' => $profile
            ];
        });

        return response()->json($formatted);
    }

    public function getHistoryTeachers()
    {
        $teachers = User::where('role', 'teacher')
                        ->whereIn('status', ['active', 'rejected'])
                        ->with(['teacherProfile', 'subjects']) 
                        ->orderBy('updated_at', 'desc')
                        ->get();

        $formatted = $teachers->map(function($t) {
            $profile = $t->teacherProfile;
            $subjectList = $t->subjects->pluck('name')->implode(', ');

            return [
                'id' => $t->id,
                'name' => $t->name,
                'email' => $t->email,
                'status' => $t->status,
                'updated_at' => $t->updated_at,
                'skills' => !empty($subjectList) ? $subjectList : ($profile->skills ?? '-'),
                'cv_url' => ($profile && $profile->cv_file) ? asset('storage/' . $profile->cv_file) : null,
                'photo_url' => ($profile && $profile->photo) ? asset('storage/' . $profile->photo) : null,
                'teacher_profile' => $profile
            ];
        });

        return response()->json($formatted);
    }

    public function verifyTeacher(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'status'  => 'required|in:active,rejected',
        ]);

        $user = User::find($request->user_id);
        $user->status = $request->status;
        $user->save();
        
        return response()->json(['message' => 'Status guru berhasil diperbarui.']);
    }

    // =========================================================================
    // 2. MANAJEMEN USER (SISWA / GURU)
    // =========================================================================

    public function getUsers(Request $request)
    {
        $role = $request->query('role', 'student');

        $users = User::where('role', $role)
                    ->whereNotIn('status', ['pending', 'rejected']) 
                    ->with('teacherProfile') 
                    ->orderBy('created_at', 'desc')
                    ->get();

        $users->transform(function($u) {
            if ($u->role === 'teacher' && $u->teacherProfile) {
                $u->photo_url = $u->teacherProfile->photo ? asset('storage/' . $u->teacherProfile->photo) : null;
            }
            return $u;
        });

        return response()->json($users);
    }

    public function updateUserStatus(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'status'  => 'required|in:active,banned',
        ]);

        $user = User::find($request->user_id);

        if ($user->role === 'admin') {
            return response()->json(['message' => 'Tidak bisa memblokir sesama Admin!'], 403);
        }

        $user->status = $request->status;
        $user->save();

        if ($request->status === 'banned') {
            try {
                if (method_exists($user, 'tokens')) {
                    $user->tokens()->delete(); 
                }
            } catch (\Exception $e) {}
        }

        return response()->json(['message' => 'Status pengguna berhasil diperbarui.']);
    }

    // =========================================================================
    // 3. MANAJEMEN PEMBAYARAN MURID (ORDER)
    // =========================================================================

    public function getOrders()
    {
        $orders = Order::with(['user', 'classroom'])
                    ->orderBy('created_at', 'desc')
                    ->get();
                    
        return response()->json($orders);
    }

    public function getPendingPayments() 
    {
        $orders = Order::where('status', 'pending')
                    ->whereNotNull('payment_proof')
                    ->where('payment_proof', '!=', '')
                    ->with('user')
                    ->orderBy('updated_at', 'desc')
                    ->get();

        $formatted = $orders->map(function($order) {
            $details = $order->class_details_snapshot ? json_decode($order->class_details_snapshot, true) : [];
            
            $subject = $details['subject'] ?? 'Kelas';
            $teacher = $details['teacher_name'] ?? 'Guru';
            $student = $details['student_name'] ?? $order->user->name ?? 'Murid';
            
            $title = "";
            if (($details['type'] ?? '') === 'Privat') {
                $title = "{$subject} - {$teacher} ({$student})";
            } else {
                $title = "{$subject} - {$teacher} (Grup)";
            }

            return [
                'id' => $order->id,
                'order_id' => $order->order_id,
                'user_name' => $order->user->name ?? 'Unknown',
                'amount' => $order->amount,
                'payment_proof' => $order->payment_proof ? asset('storage/' . $order->payment_proof) : null,
                'bank_name' => $order->bank_name,
                'sender_name' => $order->sender_name,
                'status' => 'Menunggu Verifikasi',
                'created_at' => $order->created_at,
                'subject' => $subject,
                'teacher_name' => $teacher,
                'type' => $details['type'] ?? 'Privat',
                'title' => $title, 
                'classroom' => [
                    'title' => $title,
                    'subject' => $subject
                ]
            ];
        });

        return response()->json($formatted);
    }

    // --- [VERIFIKASI PEMBAYARAN (JADWAL KOMPLEKS)] ---
    public function verifyPayment(Request $request)
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'status'   => 'required|in:paid,rejected',
        ]);

        $order = Order::find($request->order_id);
        $order->status = $request->status;

        if ($request->status === 'paid') {
            
            $details = $order->class_details_snapshot ? json_decode($order->class_details_snapshot, true) : [];
            
            $subject = $details['subject'] ?? 'Kelas';
            $teacher = $details['teacher_name'] ?? 'Guru';
            $student = $details['student_name'] ?? User::find($order->user_id)->name ?? 'Siswa';
            $method  = $details['method'] ?? 'online';
            $type    = $details['type'] ?? 'Privat';
            $locationId = $details['location_id'] ?? null;
            
            // Ambil total sesi (default 4)
            $totalSessions = isset($details['total_sessions']) ? intval($details['total_sessions']) : 4;

            // Generate Judul
            $title = ($type === 'Grup') ? "{$subject} - Grup ({$teacher})" : "{$subject} - {$student} ({$totalSessions} Sesi)";
            $theme = ($method === 'offline') ? 'from-emerald-600 to-teal-800' : 'from-blue-600 to-indigo-700';

            // Cek buat kelas baru
            $shouldCreate = $details['should_create_new_class'] ?? false;

            // Pastikan OrderController mengirim 'schedules' sebagai array
            $scheduleArray = $details['schedules'] ?? [];

            if (!$order->classroom_id || $shouldCreate) {
                if (!$order->classroom_id) {
                    
                    // Ambil jadwal pertama untuk data legacy di tabel classrooms
                    $firstDay = $scheduleArray[0]['day'] ?? null;
                    $firstTime = $scheduleArray[0]['time'] ?? null;

                    $newClass = Classroom::create([
                        'user_id'     => $details['teacher_id'], 
                        'title'       => $title,
                        'subject'     => $subject,
                        'type'        => $type, 
                        'status'      => 'Open',
                        'method'      => $method,
                        'location_id' => $locationId,
                        'theme'       => $theme,
                        'day'         => $firstDay, 
                        'time'        => $firstTime, 
                    ]);

                    // === [LOGIKA SMART SCHEDULING] ===
                    if ($type === 'Privat') {
                        if (!empty($scheduleArray) && is_array($scheduleArray)) {
                            $this->generateComplexSessions($newClass, $scheduleArray, $totalSessions);
                        } else {
                            $this->generateSessions($newClass, $details, $totalSessions);
                        }
                    } 
                    // GRUP (Jadwal Kosong Dulu)
                    else {
                         for($i=1; $i<=$totalSessions; $i++) {
                             $newClass->sessions()->create([
                                'title' => "Pertemuan $i",
                                'is_completed' => false,
                                'start_time' => null 
                            ]);
                        }
                    }
                    $order->classroom_id = $newClass->id;
                }
            }

            if ($order->classroom_id) {
                $c = Classroom::find($order->classroom_id);
                if ($c) $c->students()->syncWithoutDetaching([$order->user_id]);
            }
        }

        $order->save();
        return response()->json(['message' => 'Pembayaran diverifikasi.', 'data' => $order]);
    }

    // [FUNGSI UTAMA] Generate Jadwal Kompleks
    private function generateComplexSessions($class, $scheduleArray, $totalSessions) {
        $mapDay = [
            'Senin' => 'Monday', 'Selasa' => 'Tuesday', 'Rabu' => 'Wednesday',
            'Kamis' => 'Thursday', 'Jumat' => 'Friday', 'Sabtu' => 'Saturday', 'Minggu' => 'Sunday'
        ];

        $baseDates = [];
        $now = Carbon::now('Asia/Jakarta');

        foreach ($scheduleArray as $sched) {
            $rawDay = ucfirst(strtolower($sched['day'] ?? '')); 
            
            if (isset($mapDay[$rawDay])) {
                $engDay = $mapDay[$rawDay];
                $time = $sched['time'] ?? '09:00';
                
                $date = $now->copy();
                for ($k=0; $k<7; $k++) {
                    if ($date->format('l') === $engDay) {
                        break;
                    }
                    $date->addDay();
                }
                $date->setTimeFromTimeString($time);
                $baseDates[] = $date;
            }
        }

        usort($baseDates, function($a, $b) {
            return $a->timestamp <=> $b->timestamp;
        });

        if (count($baseDates) == 0) return; 

        $patternCount = count($baseDates);

        for ($i = 0; $i < $totalSessions; $i++) {
            $baseIndex = $i % $patternCount;
            $weeksToAdd = floor($i / $patternCount);

            $sessionDate = $baseDates[$baseIndex]->copy()->addWeeks($weeksToAdd);

            $class->sessions()->create([
                'title'        => "Pertemuan " . ($i + 1),
                'is_completed' => false,
                'start_time'   => $sessionDate,
            ]);
        }
    }

    private function generateSessions($class, $d, $total) {
        $reqDay  = $d['schedules'][0]['day'] ?? ($d['schedule_day'] ?? null);  
        $reqTime = $d['schedules'][0]['time'] ?? ($d['schedule_time'] ?? '09:00'); 
        
        $startDate = Carbon::now('Asia/Jakarta');

        if ($reqDay) {
            $map = ['Senin'=>'Monday','Selasa'=>'Tuesday','Rabu'=>'Wednesday','Kamis'=>'Thursday','Jumat'=>'Friday','Sabtu'=>'Saturday','Minggu'=>'Sunday'];
            if(isset($map[$reqDay])) $startDate = Carbon::parse("next ".$map[$reqDay], 'Asia/Jakarta')->setTimeFromTimeString($reqTime);
        }

        for ($i = 1; $i <= $total; $i++) {
            $class->sessions()->create([
                'title' => "Pertemuan $i", 'is_completed' => false, 'start_time' => $startDate->copy()->addWeeks($i - 1)
            ]);
        }
    }

    // =========================================================================
    // 4. PENGATURAN REKENING ADMIN (QRIS)
    // =========================================================================

    public function getPaymentSettings()
    {
        $settings = PaymentSetting::firstOrCreate([], [
            'merchant_name' => 'BimbelKu Official',
            'bank_name' => 'BCA',
            'account_number' => '1234567890',
            'account_name' => 'PT BimbelKu Edukasi',
        ]);
        
        if ($settings->qris_image) {
            $settings->qris_url = asset('storage/' . $settings->qris_image);
        } else {
            $settings->qris_url = null;
        }

        return response()->json($settings);
    }

    public function updatePaymentSettings(Request $request)
    {
        $request->validate([
            'merchant_name'  => 'required|string',
            'bank_name'      => 'required|string',
            'account_number' => 'required|string',
            'account_name'   => 'required|string',
            'qris_image'     => 'nullable|image|max:2048'
        ]);

        $settings = PaymentSetting::first();
        if (!$settings) $settings = new PaymentSetting();

        $settings->merchant_name = $request->merchant_name;
        $settings->bank_name = $request->bank_name;
        $settings->account_number = $request->account_number;
        $settings->account_name = $request->account_name;

        if ($request->hasFile('qris_image')) {
            if ($settings->qris_image && Storage::disk('public')->exists($settings->qris_image)) {
                Storage::disk('public')->delete($settings->qris_image);
            }
            $path = $request->file('qris_image')->store('payment_settings', 'public');
            $settings->qris_image = $path;
        }

        $settings->save();

        if ($settings->qris_image) {
            $settings->qris_url = asset('storage/' . $settings->qris_image);
        }

        return response()->json([
            'message' => 'Pengaturan pembayaran berhasil disimpan.', 
            'data' => $settings
        ]);
    }

    // =========================================================================
    // 5. MANAJEMEN KEUANGAN & GAJI GURU (DINAMIS % FEE - PER TRANSAKSI)
    // =========================================================================

    public function getCommissionSetting()
    {
        // Ambil dari DB 'settings', key 'admin_fee'. Default 15% jika belum diset.
        $fee = \App\Models\Setting::where('key', 'admin_fee')->value('value') ?? 15;
        return response()->json(['admin_fee' => (int)$fee]);
    }

    public function updateCommissionSetting(Request $request)
    {
        $request->validate([
            'admin_fee' => 'required|numeric|min:0|max:100', 
        ]);

        \App\Models\Setting::updateOrCreate(
            ['key' => 'admin_fee'],
            ['value' => $request->admin_fee]
        );

        return response()->json(['message' => 'Persentase diperbarui. Akan berlaku untuk transaksi MENDATANG.']);
    }

    public function getFinanceData()
    {
        Carbon::setLocale('id');

        // Untuk referensi tampilan dashboard (bukan untuk perhitungan saldo lama)
        $currentGlobalFee = \App\Models\Setting::where('key', 'admin_fee')->value('value') ?? 15;

        $history = Payout::with('user')->latest()->get()->map(function($p) {
            return [
                'id' => $p->id,
                'name' => $p->user->name,
                'period' => $p->period,
                'netAmount' => $p->amount,
                'transferDate' => $p->created_at->format('d M Y H:i'),
                'proof_url' => $p->proof_url ? asset('storage/' . $p->proof_url) : null,
                'status' => 'Berhasil'
            ];
        });

        $teachers = User::where('role', 'teacher')->with('teacherProfile.subjects')->get();
        $allOrders = Order::whereIn('status', ['success', 'paid', 'settled', 'completed'])->get();
        $allPayouts = Payout::whereIn('status', ['approved', 'success', 'completed'])->get();

        $pending = [];

        foreach ($teachers as $teacher) {
            if (!$teacher->teacherProfile) continue;

            $totalGross = 0;
            $totalNetIncome = 0; // Saldo Bersih Guru
            
            $mySubjectIds = $teacher->teacherProfile->subjects->pluck('id')->toArray();

            foreach ($allOrders as $order) {
                $details = json_decode($order->class_details_snapshot, true);
                $isMyOrder = false;

                if (isset($details['teacher_id']) && $details['teacher_id'] == $teacher->id) {
                    $isMyOrder = true;
                } elseif (isset($details['product_id']) && in_array($details['product_id'], $mySubjectIds)) {
                    $isMyOrder = true;
                }

                if ($isMyOrder) {
                    $totalGross += $order->amount;
                    
                    // [LOGIKA FIX] PER-TRANSACTION FEE
                    // Cek apakah di snapshot order ada 'admin_fee_percent' (disimpan saat checkout).
                    // Jika tidak ada (order lama), gunakan 15% (fallback).
                    $historicalFee = isset($details['admin_fee_percent']) ? (int)$details['admin_fee_percent'] : 15;
                    
                    // Hitung bagian guru berdasarkan fee saat transaksi itu terjadi
                    $teacherRate = (100 - $historicalFee) / 100; 
                    
                    $totalNetIncome += ($order->amount * $teacherRate);
                }
            }
            
            $totalAlreadyPaid = $allPayouts->where('user_id', $teacher->id)->sum('amount');
            $remainingToPay = $totalNetIncome - $totalAlreadyPaid;

            if ($remainingToPay > 100) {
                $periodString = Carbon::now()->format('d M Y');
                $profile = $teacher->teacherProfile;

                $pending[] = [
                    'teacherId' => $teacher->id,
                    'name' => $teacher->name,
                    'period' => "Saldo per " . $periodString,
                    'totalStudents' => 0, 
                    'grossAmount' => $totalGross, 
                    'netAmount' => $remainingToPay, 
                    'bankDetails' => [
                        'bank' => $profile->bank_name ?? 'Belum Set',
                        'number' => $profile->account_number ?? '-',
                        'name' => $profile->account_name ?? $teacher->name
                    ]
                ];
            }
        }

        // Statistik 7 Hari Terakhir (Juga Per-Transaksi)
        $sevenDaysAgo = Carbon::now()->subDays(7);
        $now = Carbon::now();

        $recentOrders = Order::where('status', 'paid')
            ->whereBetween('created_at', [$sevenDaysAgo, $now])
            ->get(); // Get collection, not sum, to iterate

        $revenue7Days = 0;
        $teacherShare7Days = 0;
        $adminProfit7Days = 0;

        foreach ($recentOrders as $order) {
            $revenue7Days += $order->amount;
            
            $details = json_decode($order->class_details_snapshot, true);
            $historicalFee = isset($details['admin_fee_percent']) ? (int)$details['admin_fee_percent'] : 15;
            
            $teacherPart = $order->amount * ((100 - $historicalFee) / 100);
            $adminPart = $order->amount * ($historicalFee / 100);

            $teacherShare7Days += $teacherPart;
            $adminProfit7Days += $adminPart;
        }

        return response()->json([
            'pending' => $pending, 
            'history' => $history, 
            'stats' => [           
                'revenue_7days' => $revenue7Days,
                'teacher_7days' => $teacherShare7Days,
                'admin_7days'   => $adminProfit7Days,
                'admin_fee_percent' => $currentGlobalFee 
            ]
        ]);
    }

    public function processPayout(Request $request)
    {
        $request->validate([
            'teacher_id' => 'required|exists:users,id',
            'amount' => 'required|numeric',
            'period' => 'required|string',
            'total_classes' => 'required', 
            'proof_file' => 'required|image|max:5120' 
        ]);

        $realTotalStudents = 0;
        try {
            $realTotalStudents = Classroom::where('user_id', $request->teacher_id)
                ->withCount('students')
                ->get()
                ->sum('students_count');
        } catch (\Exception $e) {
            $realTotalStudents = 1; 
        }

        if ($realTotalStudents == 0 && $request->amount > 0) {
            $realTotalStudents = 1; 
        }

        $path = null;
        if ($request->hasFile('proof_file')) {
            $path = $request->file('proof_file')->store('payout_proofs', 'public');
        }

        $payout = Payout::create([
            'user_id' => $request->teacher_id,
            'amount' => $request->amount,
            'period' => $request->period,
            'total_classes' => $realTotalStudents, 
            'proof_url' => $path,
            'status' => 'completed'
        ]);

        return response()->json([
            'message' => 'Gaji berhasil dicairkan!', 
            'data' => $payout
        ]);
    }

    public function getDashboardStats()
    {
        $today = Carbon::today();
        $startOfMonth = Carbon::now()->startOfMonth();
        $startOfYear = Carbon::now()->startOfYear();

        $revenueToday = Order::where('status', 'paid')->whereDate('created_at', $today)->sum('amount');
        $revenueMonth = Order::where('status', 'paid')->where('created_at', '>=', $startOfMonth)->sum('amount');
        $revenueYear  = Order::where('status', 'paid')->where('created_at', '>=', $startOfYear)->sum('amount');

        $pendingTeachers = User::where('role', 'teacher')->where('status', 'pending')->count();
        $pendingOrders = Order::where('status', 'pending')->whereNotNull('payment_proof')->count(); 
        $totalUsers = User::where('status', 'active')->count();

        return response()->json([
            'revenue' => [
                'today' => $revenueToday,
                'month' => $revenueMonth,
                'year'  => $revenueYear
            ],
            'counts' => [
                'teachers' => $pendingTeachers,
                'orders'   => $pendingOrders,
                'users'    => $totalUsers
            ]
        ]);
    }

    // =========================================================================
    // 6. MANAJEMEN SISWA (PENDING & HISTORY)
    // =========================================================================

    public function getPendingStudents()
    {
        $students = User::where('role', 'student')
                    ->where('status', 'pending')
                    ->orderBy('created_at', 'desc')
                    ->get();

        return response()->json($students);
    }

    public function verifyStudent(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'action'  => 'required|in:approve,reject'
        ]);

        $user = User::findOrFail($request->user_id);

        if ($request->action === 'approve') {
            $user->status = 'active';
            $user->save();
            return response()->json(['message' => 'Akun murid berhasil diaktifkan.']);
        } else {
            $user->status = 'rejected';
            $user->save();
            return response()->json(['message' => 'Akun murid ditolak.']);
        }
    }

    public function getStudentHistory()
    {
        $students = User::where('role', 'student')
                    ->where('status', '!=', 'pending') 
                    ->orderBy('updated_at', 'desc') 
                    ->get();

        return response()->json($students);
    }

    // =========================================================================
    // 7. FOOTER SETTINGS (ALAMAT & KONTAK SAJA)
    // =========================================================================
    
    public function updateFooterSettings(Request $request)
    {
        $data = $request->validate([
            'footer_address' => 'required|string',
            'footer_phone'   => 'required|string',
            'footer_email'   => 'required|email',
        ]);

        foreach ($data as $key => $value) {
            \App\Models\Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value]
            );
        }

        return response()->json(['message' => 'Pengaturan footer berhasil disimpan.']);
    }

    // =========================================================================
    // 8. SOCIAL MEDIA (TABEL TERPISAH)
    // =========================================================================

    public function getSocials()
    {
        // Ambil semua data dari tabel social_medias
        $socials = SocialMedia::all()->map(function($item) {
            return [
                'id' => $item->id,
                'name' => $item->name,
                'link' => $item->link,
                'icon_url' => asset('storage/' . $item->icon) 
            ];
        });
        return response()->json($socials);
    }

    public function storeSocial(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'link' => 'required|string',
            'icon' => 'required|image|max:2048' // Max 2MB
        ]);

        $path = null;
        if ($request->hasFile('icon')) {
            $path = $request->file('icon')->store('social_icons', 'public');
        }

        $social = SocialMedia::create([
            'name' => $request->name,
            'link' => $request->link,
            'icon' => $path
        ]);

        return response()->json(['message' => 'Sosmed berhasil ditambah!', 'data' => $social]);
    }

    public function deleteSocial($id)
    {
        $social = SocialMedia::find($id);
        if ($social) {
            if ($social->icon && Storage::disk('public')->exists($social->icon)) {
                Storage::disk('public')->delete($social->icon);
            }
            $social->delete();
        }
        return response()->json(['message' => 'Sosmed dihapus.']);
    }
}