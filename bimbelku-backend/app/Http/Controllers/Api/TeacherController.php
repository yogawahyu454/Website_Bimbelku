<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB; 
use App\Models\User;
use App\Models\TeacherSubject;
use App\Models\TeacherProfile;
use App\Models\Order;
use App\Models\Payout;
use App\Models\TeacherAvailability;
use Carbon\Carbon;

class TeacherController extends Controller
{
    // ==========================================
    // 1. DATA PROFIL GURU (DASHBOARD)
    // ==========================================
    public function getProfile(Request $request)
    {
        $user = Auth::user();
        
        $profile = $user->teacherProfile;

        if (!$profile) {
            $profile = TeacherProfile::create(['user_id' => $user->id]);
        }

        $profile->load(['subjects', 'locations']);

        $profileData = $profile->toArray();
        $profileData['photo_url'] = $profile->photo ? asset('storage/' . $profile->photo) : null;
        $profileData['cover_url'] = $profile->cover ? asset('storage/' . $profile->cover) : null;
        $profileData['cv_url'] = $profile->cv_file ? asset('storage/' . $profile->cv_file) : null;

        $user->subjects = $profile->subjects;
        $user->selected_locations = $profile->locations;

        return response()->json([
            'user' => $user,
            'profile' => $profileData
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        $profile = $user->teacherProfile;

        if (!$profile) {
            $profile = new TeacherProfile();
            $profile->user_id = $user->id;
        }

        $profile->title = $request->title;
        $profile->location = $request->location;
        $profile->experience = $request->experience;
        $profile->bio = $request->bio;
        $profile->whatsapp_number = $request->whatsapp_number; 
        
        if ($request->hasFile('photo')) {
            if ($profile->photo) Storage::disk('public')->delete($profile->photo);
            $profile->photo = $request->file('photo')->store('photos', 'public');
        }
        if ($request->hasFile('cover')) {
            if ($profile->cover) Storage::disk('public')->delete($profile->cover);
            $profile->cover = $request->file('cover')->store('covers', 'public');
        }
        
        // Upload CV
        if ($request->hasFile('cv_file')) {
            if ($profile->cv_file) Storage::disk('public')->delete($profile->cv_file);
            $profile->cv_file = $request->file('cv_file')->store('cvs', 'public');
        }

        $profile->save();
        
        if ($request->name) {
            $user->name = $request->name;
            $user->save();
        }

        if ($request->has('location_ids')) {
            $locationIds = is_string($request->location_ids) ? json_decode($request->location_ids) : $request->location_ids;
            if (is_array($locationIds)) {
                $profile->locations()->sync($locationIds);
            }
        }

        return response()->json(['message' => 'Profil berhasil disimpan', 'data' => $profile]);
    }

    public function updateOfflineSettings(Request $request)
    {
        $user = Auth::user();
        $profile = $user->teacherProfile;
        
        if (!$profile) $profile = TeacherProfile::create(['user_id' => $user->id]);

        if ($request->has('price_online')) $profile->price_online_private = $request->price_online;
        if ($request->has('price_offline')) $profile->price_offline_private = $request->price_offline;
        
        $profile->save();

        if ($request->has('locations')) {
            $user->locations()->sync($request->locations);
        }

        return response()->json(['message' => 'Pengaturan mengajar disimpan.']);
    }

    public function syncSubjects(Request $request)
    {
        $request->validate(['subjects' => 'required|array']);

        $user = Auth::user();
        $profile = $user->teacherProfile;

        if (!$profile) {
            $profile = TeacherProfile::create(['user_id' => $user->id]);
        }
        
        TeacherSubject::where('teacher_profile_id', $profile->id)->delete();

        foreach ($request->subjects as $sub) {
            TeacherSubject::create([
                'teacher_profile_id' => $profile->id, 
                'name' => $sub['name'],
                
                // Harga Regular
                'price_online_private' => $sub['price_online_private'] ?? 0,
                'price_online_group' => $sub['price_online_group'] ?? 0,
                'price_offline_private' => $sub['price_offline_private'] ?? 0,
                'price_offline_group' => $sub['price_offline_group'] ?? 0,
                
                // Harga Paket PRIVAT
                'price_online_4' => $sub['price_online_4'] ?? 0,
                'price_online_8' => $sub['price_online_8'] ?? 0,
                'price_online_12' => $sub['price_online_12'] ?? 0,
                'price_offline_4' => $sub['price_offline_4'] ?? 0,
                'price_offline_8' => $sub['price_offline_8'] ?? 0,
                'price_offline_12' => $sub['price_offline_12'] ?? 0,

                // Harga Paket GRUP
                'price_online_group_4' => $sub['price_online_group_4'] ?? 0,
                'price_online_group_8' => $sub['price_online_group_8'] ?? 0,
                'price_online_group_12' => $sub['price_online_group_12'] ?? 0,
                'price_offline_group_4' => $sub['price_offline_group_4'] ?? 0,
                'price_offline_group_8' => $sub['price_offline_group_8'] ?? 0,
                'price_offline_group_12' => $sub['price_offline_group_12'] ?? 0,

                // Legacy Support
                'price_private' => $sub['price_offline_private'] ?? 0,
                'price_group' => $sub['price_offline_group'] ?? 0,
                'price_online' => $sub['price_online_private'] ?? 0,
                'price_offline' => $sub['price_offline_private'] ?? 0,
                
                'is_active' => true,
                'is_online' => filter_var($sub['is_online'] ?? true, FILTER_VALIDATE_BOOLEAN),
                'is_offline' => filter_var($sub['is_offline'] ?? true, FILTER_VALIDATE_BOOLEAN)
            ]);
        }

        return response()->json(['message' => 'Mata pelajaran & semua paket harga berhasil disimpan!']);
    }

    public function toggleSubjectStatus(Request $request, $id)
    {
        $user = Auth::user();
        $profile = $user->teacherProfile;
        
        $subject = TeacherSubject::where('teacher_profile_id', $profile->id)->where('id', $id)->first();
        if ($subject) {
            $subject->is_active = $request->is_active;
            $subject->save();
        }

        return response()->json(['message' => 'Status mapel diubah.']);
    }

    public function updateBank(Request $request) {
        $user = Auth::user();
        $profile = TeacherProfile::firstOrCreate(['user_id' => $user->id]);
        $profile->update($request->only(['bank_name', 'account_number', 'account_name']));
        return response()->json(['message' => 'Rekening berhasil disimpan.']);
    }

    // ==========================================
    // 3. KEUANGAN & GAJI
    // ==========================================
    public function getSalaryData(Request $request) {
        $user = $request->user();
        Carbon::setLocale('id'); 

        // Rate sekarang (Hanya untuk badge tampilan)
        $currentAdminFee = \App\Models\Setting::where('key', 'admin_fee')->value('value') ?? 15;

        $orders = Order::whereIn('status', ['success', 'paid', 'settled', 'completed'])->get();
        $totalIncomeNetto = 0; 
        
        $mySubjectIds = TeacherSubject::whereHas('teacherProfile', function($q) use ($user) {
            $q->where('user_id', $user->id);
        })->pluck('id')->toArray();

        foreach ($orders as $order) {
            $details = json_decode($order->class_details_snapshot, true);
            $isMyOrder = false;

            if (isset($details['teacher_id']) && $details['teacher_id'] == $user->id) {
                $isMyOrder = true;
            } elseif (isset($details['product_id']) && in_array($details['product_id'], $mySubjectIds)) {
                $isMyOrder = true;
            }

            if ($isMyOrder) {
                $historicalFee = isset($details['admin_fee_percent']) ? (int)$details['admin_fee_percent'] : 15;
                $historicalRate = (100 - $historicalFee) / 100;
                $totalIncomeNetto += ($order->amount * $historicalRate);
            }
        }

        $totalWithdrawn = 0;
        $formattedHistory = [];
        
        try {
            $payouts = Payout::where('user_id', $user->id)->orderBy('created_at', 'desc')->get();
            $totalWithdrawn = $payouts->whereIn('status', ['approved', 'success', 'completed'])->sum('amount');
            
            $formattedHistory = $payouts->map(function($p) {
                return [
                    'id' => $p->id,
                    'period' => $p->period,
                    'amount' => $p->amount,
                    'transfer_date' => $p->created_at->format('d M Y'), 
                    'total_students' => $p->total_classes ?? '-',
                    'status' => $p->status === 'completed' ? 'Lunas' : $p->status,
                    'proof_url' => $p->proof_url ? asset('storage/' . $p->proof_url) : null
                ];
            });

        } catch (\Exception $e) {
            $formattedHistory = [];
        }

        $currentBalance = $totalIncomeNetto - $totalWithdrawn;
        if ($currentBalance < 0) $currentBalance = 0;

        $newStudentsWeek = 0;
        $totalStudents = 0;

        try {
            $newStudentsWeek = DB::table('class_students') 
                ->join('classrooms', 'class_students.classroom_id', '=', 'classrooms.id')
                ->where('classrooms.user_id', $user->id)
                ->whereBetween('class_students.joined_at', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()])
                ->count();

            $totalStudents = DB::table('class_students')
                ->join('classrooms', 'class_students.classroom_id', '=', 'classrooms.id')
                ->where('classrooms.user_id', $user->id)
                ->count();
        } catch (\Exception $e) {
            $newStudentsWeek = 0;
            $totalStudents = 0;
        }

        return response()->json([
            'current_period' => Carbon::now()->translatedFormat('F Y'),
            'balance' => round($currentBalance),          
            'pending_amount' => round($currentBalance),   
            'new_students_week' => $newStudentsWeek,
            'student_count_week' => $newStudentsWeek, 
            'total_students' => $totalStudents,
            'total_income' => round($totalIncomeNetto),
            'total_withdrawn' => round($totalWithdrawn),
            'history' => $formattedHistory,
            'share_percent' => 100 - $currentAdminFee 
        ]);
    }

    // =========================================================
    // 4. SHOW PUBLIC PROFILE (Detail Guru)
    // =========================================================
    public function show($id) {
        $teacher = User::with(['teacherProfile.locations', 'availabilities', 'ratings.student'])
            ->where('id', $id)
            ->first();
            
        if (!$teacher) return response()->json(['message' => 'Guru tidak ditemukan'], 404);
        
        $profile = $teacher->teacherProfile;
        
        $subjects = TeacherSubject::where('teacher_profile_id', $profile->id)
            ->where('is_active', true)
            ->get();

        $avgRating = $teacher->ratings->avg('rating');
        $countRating = $teacher->ratings->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $teacher->id,
                'name' => $teacher->name,
                'avatar' => ($profile && $profile->photo) ? asset('storage/'.$profile->photo) : "https://via.placeholder.com/150",
                'coverImage' => ($profile && $profile->cover) ? asset('storage/'.$profile->cover) : null,
                'title' => $profile->title ?? 'Tutor',
                'location' => $profile->location ?? 'Indonesia',
                'about' => $profile->bio ?? '-',
                'experience' => $profile->experience ?? '0',
                
                'rating_avg' => round($avgRating, 1) ?: 5.0,
                'rating_count' => $countRating,
                
                // [FIX] Mengambil foto asli murid jika ada
                'reviews' => $teacher->ratings->map(function($r) {
                    $studentAvatar = null;
                    // Cek apakah murid punya avatar di database
                    if ($r->student && $r->student->avatar) {
                        $studentAvatar = asset('storage/' . $r->student->avatar);
                    } else {
                        // Jika tidak ada foto, gunakan generator avatar berdasarkan nama
                        $name = $r->student ? $r->student->name : 'User';
                        $studentAvatar = 'https://ui-avatars.com/api/?background=random&name=' . urlencode($name);
                    }

                    return [
                        'id' => $r->id,
                        'student_name' => $r->student ? $r->student->name : 'User',
                        'student_avatar' => $studentAvatar,
                        'rating' => $r->rating,
                        'comment' => $r->review,
                        'created_at' => $r->created_at->diffForHumans(),
                    ];
                }),

                'products' => $subjects->map(function($sub) {
                    return [
                        'id' => $sub->id,
                        'name' => $sub->name,
                        'price_online_private' => $sub->price_online_private,
                        'price_online_group' => $sub->price_online_group,
                        'price_offline_private' => $sub->price_offline_private,
                        'price_offline_group' => $sub->price_offline_group,
                        'price_online_4' => $sub->price_online_4,
                        'price_online_8' => $sub->price_online_8,
                        'price_online_12' => $sub->price_online_12,
                        'price_offline_4' => $sub->price_offline_4,
                        'price_offline_8' => $sub->price_offline_8,
                        'price_offline_12' => $sub->price_offline_12,
                        'price_online_group_4' => $sub->price_online_group_4,
                        'price_online_group_8' => $sub->price_online_group_8,
                        'price_online_group_12' => $sub->price_online_group_12,
                        'price_offline_group_4' => $sub->price_offline_group_4,
                        'price_offline_group_8' => $sub->price_offline_group_8,
                        'price_offline_group_12' => $sub->price_offline_group_12,
                        'is_online' => $sub->is_online,
                        'is_offline' => $sub->is_offline,
                    ];
                }),
                
                'locations' => $profile->locations, 
                'schedule_slots' => $teacher->availabilities,
            ]
        ]);
    }

    // ===============================================================
    // [FIX FINAL] INDEX: LIST GURU + FILTER LENGKAP (Q, LOCATION, CATEGORY)
    // ===============================================================
    public function index(Request $request) {
        // Start Query Base
        $query = User::where('role', 'teacher')->with(['teacherProfile', 'ratings']);

        // 1. FILTER: SEARCH / KEYWORD / MAPEL (Parameter: 'q')
        // Ini yang dikirim frontend: "q"
        if ($request->has('q') && !empty($request->q) && $request->q !== 'Semua') {
            $keyword = $request->q;
            $query->where(function($q) use ($keyword) {
                // Cari di Nama Guru
                $q->where('name', 'like', "%{$keyword}%")
                  // Atau Cari di Profil (Judul/Bio)
                  ->orWhereHas('teacherProfile', function($subQ) use ($keyword) {
                      $subQ->where('title', 'like', "%{$keyword}%")
                           ->orWhere('bio', 'like', "%{$keyword}%");
                  })
                  // [PENTING] Cari juga di Mata Pelajaran (karena frontend kirim mapel via 'q')
                  ->orWhereHas('teacherProfile.subjects', function($subQ) use ($keyword) {
                      $subQ->where('name', 'like', "%{$keyword}%");
                  });
            });
        }
        // Fallback untuk parameter legacy 'search' atau 'keyword' (jika dipakai di tempat lain)
        elseif ($request->has('search') || $request->has('keyword')) {
             $keyword = $request->search ?? $request->keyword;
             if (!empty($keyword)) {
                $query->where(function($q) use ($keyword) {
                    $q->where('name', 'like', "%{$keyword}%")
                      ->orWhereHas('teacherProfile', function($subQ) use ($keyword) {
                          $subQ->where('title', 'like', "%{$keyword}%")
                               ->orWhere('bio', 'like', "%{$keyword}%");
                      });
                });
             }
        }

        // 2. FILTER: LOKASI (Parameter: 'location')
        if ($request->has('location') && $request->location !== 'Semua' && !empty($request->location)) {
            $location = $request->location;
            $query->whereHas('teacherProfile', function($q) use ($location) {
                $q->where('location', 'like', "%{$location}%");
            });
        }

        // 3. FILTER: KATEGORI / METODE (Parameter: 'category' -> Online/Offline)
        if ($request->has('category') && $request->category !== 'Semua' && !empty($request->category)) {
            $cat = strtolower($request->category); // online / offline
            if ($cat === 'online') {
                $query->whereHas('teacherProfile.subjects', function($q) {
                    $q->where('is_online', true);
                });
            } elseif ($cat === 'offline') {
                $query->whereHas('teacherProfile.subjects', function($q) {
                    $q->where('is_offline', true);
                });
            }
        }

        // Eksekusi Query
        $teachers = $query->get();

        // Mapping Data (Tetap sama seperti sebelumnya agar Card tidak error)
        $data = $teachers->map(function($teacher) {
            $profile = $teacher->teacherProfile;
            $profileId = $profile ? $profile->id : 0;
            
            $countRating = $teacher->ratings->count();
            $avgRating = ($countRating > 0) ? round($teacher->ratings->avg('rating'), 1) : 5.0;
            
            // Ambil nama mapel (maks 3)
            $subjects = TeacherSubject::where('teacher_profile_id', $profileId)
                ->where('is_active', true)
                ->limit(3) 
                ->pluck('name')
                ->toArray();

            // Cek harga termurah
            $allSubjects = TeacherSubject::where('teacher_profile_id', $profileId)
                ->where('is_active', true)
                ->get(); 

            $prices = [];
            $priceColumns = [
                'price_online_private', 'price_offline_private',
                'price_online_group', 'price_offline_group',
                'price_online_4', 'price_online_8', 'price_online_12',
                'price_offline_4', 'price_offline_8', 'price_offline_12',
                'price_online_group_4', 'price_online_group_8', 'price_online_group_12',
                'price_offline_group_4', 'price_offline_group_8', 'price_offline_group_12'
            ];

            foreach($allSubjects as $sub) {
                foreach ($priceColumns as $col) {
                    if (!empty($sub->$col) && $sub->$col > 0) {
                        $prices[] = (int)$sub->$col;
                    }
                }
            }

            $minPrice = (!empty($prices)) ? min($prices) : 0;
            $isOnline = $allSubjects->contains('is_online', true);
            $isOffline = $allSubjects->contains('is_offline', true);

            return [
                'id' => $teacher->id,
                'name' => $teacher->name,
                'avatar' => ($profile && $profile->photo) ? asset('storage/'.$profile->photo) : "https://via.placeholder.com/150",
                'title' => $profile->title ?? 'Guru Profesional',
                'location' => $profile->location ?? 'Indonesia',
                'bioShort' => $profile->bio ? substr($profile->bio, 0, 100) . '...' : '-',
                'rating' => (float)$avgRating,
                'reviewCount' => (int)$countRating,
                'price' => (int)$minPrice,
                'startingPrice' => (int)$minPrice,
                'subjects' => $subjects,
                'isOnline' => $isOnline, 
                'isOffline' => $isOffline,
            ];
        });

        return response()->json($data);
    }
}