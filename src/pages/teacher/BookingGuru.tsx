import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTeacherDetail } from '../../lib/api';
import { toast } from "sonner"; // Pakai notifikasi bawaan template Mas

// Tipe Data
interface Teacher {
  id: number;
  name: string;
  profile: {
    title: string;
    bio: string;
    price_online: number;
    price_offline: number;
    photo_url: string | null;
  };
  locations: { id: number; name: string; city: string; address: string }[];
  schedule_slots: { day: string; time: string }[];
  subjects: { id: number; name: string }[];
}

const BookingGuru = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [teacher, setTeacher] = useState<Teacher | null>(null);
    const [loading, setLoading] = useState(true);

    // --- STATE UNTUK MENYIMPAN PILIHAN MURID ---
    const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
    const [bookingType, setBookingType] = useState<'online' | 'offline' | null>(null);
    const [selectedLocation, setSelectedLocation] = useState<number | null>(null);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null); // Format: "Senin-13:00:00"

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            try {
                const result = await getTeacherDetail(id);
                setTeacher(result.data);
            } catch (error) {
                toast.error("Gagal memuat data guru");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    // HITUNG TOTAL HARGA OTOMATIS
    const totalPrice = bookingType === 'online' 
        ? teacher?.profile.price_online 
        : teacher?.profile.price_offline;

    // FUNGSI SAAT TOMBOL "LANJUT BAYAR" DIKLIK
    const handleCheckout = () => {
        // Validasi: Pastikan semua sudah dipilih
        if (!selectedSubject) return toast.error("Pilih Mata Pelajaran dulu!");
        if (!bookingType) return toast.error("Pilih Mode Belajar (Online/Offline)!");
        if (bookingType === 'offline' && !selectedLocation) return toast.error("Pilih Lokasi Belajar!");
        if (!selectedSlot) return toast.error("Pilih Jadwal Belajar!");

        // Kalau sukses, kita console log dulu (nanti disambung ke Payment)
        console.log("SIAP CHECKOUT:", {
            teacher_id: teacher?.id,
            subject_id: selectedSubject,
            type: bookingType,
            location_id: selectedLocation,
            schedule: selectedSlot,
            amount: totalPrice
        });

        toast.success("Data lengkap! Lanjut ke pembayaran...");
        // navigate('/payment'); // Nanti kita aktifkan ini
    };

    if (loading) return <div className="p-10 text-center">Sedang memuat...</div>;
    if (!teacher) return <div className="p-10 text-center">Guru tidak ditemukan</div>;

    return (
        <div className="max-w-3xl mx-auto p-6 mt-10 bg-white shadow-xl rounded-xl border border-gray-100">
            
            {/* 1. HEADER PROFIL */}
            <div className="flex items-center gap-6 border-b pb-6 mb-6">
                <div className="w-20 h-20 bg-gray-200 rounded-full overflow-hidden">
                    {teacher.profile.photo_url ? (
                        <img src={teacher.profile.photo_url} alt={teacher.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500 text-xs">No Foto</div>
                    )}
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{teacher.name}</h1>
                    <p className="text-gray-600">{teacher.profile.title}</p>
                </div>
            </div>

            {/* 2. PILIH MAPEL */}
            <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-2">1. Pilih Mata Pelajaran</h3>
                <div className="flex flex-wrap gap-2">
                    {teacher.subjects.length > 0 ? teacher.subjects.map(sub => (
                        <button 
                            key={sub.id}
                            onClick={() => setSelectedSubject(sub.id)}
                            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all
                                ${selectedSubject === sub.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 hover:bg-gray-50'}
                            `}
                        >
                            {sub.name}
                        </button>
                    )) : <p className="text-sm text-gray-500 italic">Tidak ada mapel khusus.</p>}
                     {/* Opsi Default jika mapel kosong */}
                     <button onClick={() => setSelectedSubject(999)} className={`px-4 py-2 rounded-lg border text-sm ${selectedSubject === 999 ? 'bg-blue-600 text-white' : ''}`}>Umum</button>
                </div>
            </div>

            {/* 3. PILIH ONLINE / OFFLINE */}
            <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-2">2. Pilih Mode Belajar</h3>
                <div className="grid grid-cols-2 gap-4">
                    <button 
                        onClick={() => { setBookingType('online'); setSelectedLocation(null); }}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${bookingType === 'online' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                    >
                        <div className="font-bold text-gray-800">Zoom / Online</div>
                        <div className="text-blue-600 font-semibold">Rp {teacher.profile.price_online.toLocaleString()}</div>
                    </button>

                    <button 
                        onClick={() => setBookingType('offline')}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${bookingType === 'offline' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}
                    >
                        <div className="font-bold text-gray-800">Tatap Muka / Offline</div>
                        <div className="text-green-600 font-semibold">Rp {teacher.profile.price_offline.toLocaleString()}</div>
                    </button>
                </div>
            </div>

            {/* 4. PILIH LOKASI (Hanya Muncul Jika Offline) */}
            {bookingType === 'offline' && (
                <div className="mb-6 animate-fade-in">
                    <h3 className="font-bold text-gray-800 mb-2">3. Pilih Lokasi Pertemuan</h3>
                    <div className="space-y-2">
                        {teacher.locations.map(loc => (
                            <button 
                                key={loc.id}
                                onClick={() => setSelectedLocation(loc.id)}
                                className={`w-full text-left p-3 rounded-lg border flex justify-between items-center
                                    ${selectedLocation === loc.id ? 'bg-green-100 border-green-500 ring-1 ring-green-500' : 'bg-white hover:bg-gray-50'}
                                `}
                            >
                                <div>
                                    <div className="font-semibold text-sm">{loc.name}</div>
                                    <div className="text-xs text-gray-500">{loc.address}</div>
                                </div>
                                {selectedLocation === loc.id && <span className="text-green-600">✓</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* 5. PILIH JADWAL */}
            <div className="mb-8">
                <h3 className="font-bold text-gray-800 mb-2">4. Pilih Jadwal</h3>
                <div className="flex flex-wrap gap-3">
                    {teacher.schedule_slots.map((slot, idx) => {
                        const slotValue = `${slot.day}-${slot.time}`; // ID unik buat slot
                        return (
                            <button 
                                key={idx}
                                onClick={() => setSelectedSlot(slotValue)}
                                className={`px-4 py-2 rounded-lg border text-sm font-medium
                                    ${selectedSlot === slotValue ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}
                                `}
                            >
                                {slot.day}, {slot.time.substring(0, 5)}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* FOOTER TOTAL & TOMBOL */}
            <div className="border-t pt-6 flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm">Total Pembayaran</p>
                    <h2 className="text-2xl font-bold text-blue-700">
                        {totalPrice ? `Rp ${totalPrice.toLocaleString()}` : '-'}
                    </h2>
                </div>
                <button 
                    onClick={handleCheckout}
                    disabled={!bookingType || !selectedSlot}
                    className={`px-8 py-3 rounded-full font-bold text-white transition-all shadow-lg
                        ${(!bookingType || !selectedSlot) ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'}
                    `}
                >
                    Lanjut Pembayaran →
                </button>
            </div>

        </div>
    );
};

export default BookingGuru;