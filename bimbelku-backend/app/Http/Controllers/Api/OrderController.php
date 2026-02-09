<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Classroom;
use App\Models\TeacherSubject;
use App\Models\Location; 
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class OrderController extends Controller
{
    /**
     * 1. CHECKOUT (MURID MEMBELI KELAS)
     */
    public function checkout(Request $request)
    {
        // 1. Validasi Input
        $request->validate([
            'product_id'     => 'required|exists:teacher_subjects,id',
            'type'           => 'required|in:Privat,Grup',
            'method'         => 'required|in:online,offline',
            'total_sessions' => 'required|integer', 
            // [REVISI] Location ID jadi NULLABLE agar bisa terima "Rumah Siswa"
            'location_id'    => 'nullable', 
            'schedules'      => 'array',
            'notes'          => 'nullable|string', // [BARU] Menerima catatan alamat
            'maps_link'      => 'nullable|string', // [BARU] Terima maps link jika dikirim manual
        ]);

        // Validasi Manual: Privat wajib pilih minimal 1 jadwal
        if ($request->input('type') === 'Privat' && count($request->input('schedules', [])) < 1) {
            return response()->json([
                'message' => 'Pilih minimal 1 jadwal untuk kelas Privat.',
                'errors' => ['schedules' => ['Jadwal wajib dipilih untuk kelas Privat.']]
            ], 422);
        }

        $user = Auth::user(); 
        
        // 2. Ambil data produk
        $product = TeacherSubject::with('teacherProfile.user')->find($request->input('product_id'));
        
        if (!$product) {
            return response()->json(['message' => 'Produk tidak ditemukan.'], 404);
        }

        // [ANTI-ERROR VS CODE] Gunakan data_get()
        $teacherId   = data_get($product, 'teacherProfile.user.id');
        $teacherName = data_get($product, 'teacherProfile.user.name');
        $productName = data_get($product, 'name');
        $productId   = data_get($product, 'id');

        if (!$teacherId) {
             return response()->json(['message' => 'Data guru tidak valid.'], 400);
        }

        // =================================================================
        // [LOGIKA JOIN KELAS GRUP]
        // =================================================================
        
        $existingClassroom = null;
        $schedulesToSave = $request->input('schedules', []); 

        // Hanya cari kelas jika tipe GRUP
        if ($request->input('type') === 'Grup') {
            $query = Classroom::where('user_id', $teacherId)
                ->where('subject', $productName)
                ->where('type', 'Grup')
                ->where('method', $request->input('method'))
                ->where('status', 'Open'); 

            if ($request->input('method') === 'offline' && $request->input('location_id')) {
                $query->where('location_id', $request->input('location_id'));
            }

            $existingClassroom = $query->latest()->first();

            // Jika Grup Baru (belum ada kelas), jadwal kosongkan di snapshot
            // Nanti Guru yang akan mengatur jadwal ini di Dashboard Guru.
            if (!$existingClassroom) {
                $schedulesToSave = []; 
            }
        }

        // =================================================================
        // [LOGIKA CEK DUPLIKASI]
        // =================================================================
        
        $studentId = data_get($user, 'id');
        
        $alreadyActive = Classroom::where('user_id', $teacherId)
            ->where('subject', $productName)
            ->where('status', 'Open')
            ->whereHas('students', function($query) use ($studentId) {
                $query->where('users.id', $studentId);
            })
            ->exists();

        if ($alreadyActive) {
            return response()->json(['message' => "Gagal! Anda sudah terdaftar di kelas aktif ini."], 400);
        }

        // Cek Order Pending
        $hasPendingOrder = Order::where('user_id', $studentId)
            ->where('status', 'pending')
            ->where('class_details_snapshot', 'LIKE', '%"product_id":' . $productId . '%')
            ->first();

        if ($hasPendingOrder) {
            return response()->json(['message' => 'Anda masih memiliki pesanan pending untuk kelas ini.'], 400);
        }

        // 3. Tentukan Harga Dinamis
        $mode  = $request->input('method') === 'online' ? 'online' : 'offline';
        $type  = $request->input('type') === 'Privat' ? '' : '_group'; 
        $count = $request->input('total_sessions');
        
        $colName = "price_{$mode}{$type}_{$count}";
        $baseColName = "price_{$mode}" . ($type ? '_group' : '_private'); 

        $price = data_get($product, $colName);
        
        if (!$price || $price == 0) {
            $basePrice = data_get($product, $baseColName, 0);
            $price = $basePrice * $count;
        }

        if ($price <= 0) {
             return response()->json(['message' => 'Konfigurasi harga guru belum lengkap.'], 400);
        }

        // [PENTING] Ambil setting Fee Admin SAAT INI dari database
        $currentAdminFee = \App\Models\Setting::where('key', 'admin_fee')->value('value') ?? 15;

        // =================================================================
        // [BARU] LOGIKA PENENTUAN LOKASI (SNAPSHOT DATA)
        // =================================================================
        $locationSnapshot = null;
        
        if ($request->input('method') === 'offline') {
            // A. Jika User Memilih Lokasi Guru (Ada ID-nya)
            if ($request->input('location_id')) {
                $loc = Location::find($request->input('location_id'));
                if ($loc) {
                    $locationSnapshot = [
                        'name'      => $loc->name,
                        'address'   => $loc->address,
                        'maps_link' => $loc->maps_link, // Link Guru
                        'type'      => 'teacher_location',
                        'id'        => $loc->id
                    ];
                }
            } 
            // B. Jika ID Kosong -> Berarti "Rumah Siswa"
            else {
                // Ambil alamat dari 'notes' (dikirim frontend) atau fallback ke profil user
                $addressText = $request->input('notes') ?? $user->address ?? 'Alamat siswa';
                $locationSnapshot = [
                    'name'      => 'Rumah Siswa',
                    'address'   => $addressText, // Ini akan berisi alamat lengkap
                    'maps_link' => $request->input('maps_link') ?? $user->maps_link, // [FIX] Simpan Maps Link Murid
                    'type'      => 'student_home',
                    'id'        => null
                ];
            }
        } else {
            // C. Jika Online
            $locationSnapshot = [
                'name' => 'Online Class', 
                'address' => 'Via Zoom/Google Meet',
                'type' => 'online'
            ];
        }

        // 4. Simpan Snapshot Detail
        $classSnapshot = [
            'teacher_id'   => $teacherId,
            'teacher_name' => $teacherName,
            'student_name' => data_get($user, 'name'), 
            'subject'      => $productName,
            'type'         => $request->input('type'),
            'method'       => $request->input('method'),
            
            // [FIX] Simpan data lokasi lengkap di sini
            'location'     => $locationSnapshot,
            
            'location_id'  => $request->input('location_id'), // Tetap simpan ID jika ada (opsional)
            'product_id'   => $productId,
            'status'       => 'Open',
            'schedules'    => $schedulesToSave, 
            'total_sessions' => $count,
            'should_create_new_class' => ($request->input('type') === 'Grup' && !$existingClassroom),
            'target_classroom_id' => data_get($existingClassroom, 'id'),
            'admin_fee_percent' => (int)$currentAdminFee,
            
            // [FIX] Simpan Notes juga terpisah agar mudah dibaca
            'notes' => $request->input('notes')
        ];

        // 5. Buat Order
        // Kita TIDAK menyimpan location_id di kolom tabel orders untuk menghindari error database
        // Semua info lokasi sudah aman di dalam class_details_snapshot
        $order = Order::create([
            'user_id' => $studentId,
            'classroom_id' => data_get($existingClassroom, 'id'), 
            'amount' => $price,
            'status' => 'pending',
            'class_details_snapshot' => json_encode($classSnapshot),
            'order_id' => 'INV-' . time() . rand(100,999),
        ]);

        return response()->json([
            'message'         => 'Order berhasil dibuat.',
            'order_id'        => $order->id,
            'order_number'    => $order->order_id,
            'amount'          => $order->amount,
            'status_info'     => $existingClassroom ? 'Bergabung ke Grup' : 'Menunggu Pembuatan Grup Baru',
            'created_at'      => $order->created_at 
        ]);
    }

    /**
     * 2. UPLOAD BUKTI BAYAR
     */
    public function pay(Request $request, $id)
    {
        $request->validate([
            'file'        => 'required|image|max:5120', 
            'sender_name' => 'required|string',
            'bank_name'   => 'required|string',
        ]);

        $order = Order::where('user_id', Auth::id())->findOrFail($id);

        if ($request->hasFile('file')) {
            if (data_get($order, 'payment_proof')) {
                Storage::disk('public')->delete(data_get($order, 'payment_proof'));
            }
            $path = $request->file('file')->store('payment_proofs', 'public');
            $order->update([
                'payment_proof' => $path,
                'sender_name'   => $request->input('sender_name'),
                'bank_name'     => $request->input('bank_name'),
            ]);
            return response()->json(['message' => 'Bukti pembayaran berhasil diupload. Tunggu verifikasi admin.']);
        }
        return response()->json(['message' => 'File gagal diupload.'], 422);
    }

    /**
     * 3. CEK TAGIHAN AKTIF
     */
    public function getActiveOrder(Request $request)
    {
        $order = Order::where('user_id', Auth::id())
                    ->where('status', 'pending')
                    ->whereNull('payment_proof') 
                    ->latest()
                    ->first();

        if (!$order) return response()->json(null); 

        $snapshot = data_get($order, 'class_details_snapshot');
        $details = json_decode($snapshot, true);

        return response()->json([
            'order_id'     => data_get($order, 'id'),
            'order_number' => data_get($order, 'order_id'),
            'amount'       => data_get($order, 'amount'),
            'created_at'   => $order->created_at,
            'subject'      => $details['subject'] ?? 'Kelas',
            'type'         => ($details['method'] ?? 'Online') . ' - ' . ($details['type'] ?? 'Privat'),
            'tutor_name'   => $details['teacher_name'] ?? 'Guru', 
        ]);
    }

    /**
     * 4. BATALKAN PESANAN
     */
    public function cancelOrder(Request $request, $id)
    {
        $order = Order::where('user_id', Auth::id())->findOrFail($id);
        
        if (data_get($order, 'status') !== 'pending') {
            return response()->json(['message' => 'Gagal! Pesanan sudah diproses atau dibayar.'], 400);
        }
        $order->status = 'cancelled'; 
        $order->save();
        return response()->json(['message' => 'Pesanan berhasil dibatalkan.']);
    }

    /**
     * 5. RIWAYAT TRANSAKSI
     */
    public function index(Request $request)
    {
        $orders = Order::where('user_id', Auth::id())
                    ->orderBy('created_at', 'desc')
                    ->get();

        $mapped = $orders->map(function(Order $o) { 
            $snapshot = data_get($o, 'class_details_snapshot');
            $details = $snapshot ? json_decode($snapshot, true) : null;
            
            $scheduleText = '-';
            if (isset($details['schedules']) && is_array($details['schedules']) && count($details['schedules']) > 0) {
                $scheduleText = collect($details['schedules'])
                                ->map(fn($s) => ($s['day'] ?? '') . ' ' . ($s['time'] ?? ''))
                                ->implode(', ');
            } elseif (isset($details['type']) && $details['type'] === 'Grup') {
                $scheduleText = 'Jadwal ditentukan Guru';
            }

            return [
                'id'         => data_get($o, 'id'),
                'order_id'   => data_get($o, 'order_id'),
                'amount'     => data_get($o, 'amount'),
                'status'     => data_get($o, 'status'),
                'created_at' => $o->created_at,
                'subject'    => $details['subject'] ?? '-',
                'tutor_name' => $details['teacher_name'] ?? '-',
                'type'       => ($details['method'] ?? '') . ' - ' . ($details['type'] ?? '-'),
                'schedule'   => $scheduleText
            ];
        });

        return response()->json($mapped);
    }
}