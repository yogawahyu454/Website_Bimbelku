import React, { useState, useEffect } from 'react';
import { 
  X, MapPin, Video, User, Users, ArrowRight, Loader2, Clock, 
  Sparkles, ShieldCheck, CheckCircle2, Zap, Crown, Store, Home
} from 'lucide-react';
import { toast } from "sonner";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutor: any;           
  selectedSubject: any; 
  initialMode?: 'online' | 'offline' | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ 
    isOpen, onClose, tutor, selectedSubject, initialMode 
}) => {
    const navigate = useNavigate();
    
    const [locationType, setLocationType] = useState<'online' | 'offline' | null>(null);
    const [classType, setClassType] = useState<'private' | 'group' | null>(null);
    const [selectedLocation, setSelectedLocation] = useState<any>(null);
    const [sessionCount, setSessionCount] = useState<number>(4); 
    const [schedules, setSchedules] = useState<any[]>([]);
    const [viewingDay, setViewingDay] = useState<string>(""); 
    const [selectedSlots, setSelectedSlots] = useState<{day: string, time: string}[]>([]);
    const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // [BARU] Data User Login untuk ambil alamat
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        if (isOpen) {
            setLocationType(initialMode || null);
            setClassType(null);
            setSessionCount(4); 
            setSelectedLocation(null);
            setViewingDay("");
            setSelectedSlots([]); 
            
            // Ambil data user dari localstorage
            const storedUser = localStorage.getItem("user");
            if(storedUser) setCurrentUser(JSON.parse(storedUser));

            if (tutor?.id) fetchTeacherSchedule(tutor.id);
        }
    }, [isOpen, initialMode, tutor]);

    const fetchTeacherSchedule = async (teacherId: number) => {
        setIsLoadingSchedule(true);
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/public/teachers/${teacherId}/schedule`);
            setSchedules(response.data);
            const firstActive = response.data.find((s:any) => s.is_active);
            if(firstActive) setViewingDay(firstActive.day);
        } catch (error) {
            console.error("Gagal load jadwal guru", error);
        } finally {
            setIsLoadingSchedule(false);
        }
    };

    if (!isOpen || !selectedSubject) return null;

    const fmt = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

    // HITUNG HARGA
    const getPrice = () => {
        if (!locationType) return 0;
        const mode = locationType === 'online' ? 'online' : 'offline';
        const suffix = classType === 'group' ? '_group' : '';
        const unitKey = `price_${mode}${classType === 'group' ? '_group' : '_private'}`;
        const packageKey = `price_${mode}${suffix}_${sessionCount}`;
        
        // Cek harga paket dulu, kalau 0 pakai harga unit * jumlah
        let price = Number(selectedSubject[packageKey]);
        if (!price) {
             price = (Number(selectedSubject[unitKey]) || 0) * sessionCount;
        }
        return price;
    };

    const finalPrice = getPrice();

    const toggleSlot = (day: string, time: string, isBooked: boolean) => {
        if (isBooked) return;
        const isSelected = selectedSlots.some(s => s.day === day && s.time === time);
        if (isSelected) {
            setSelectedSlots(prev => prev.filter(s => !(s.day === day && s.time === time)));
        } else {
            if (selectedSlots.length >= 3) return toast.error("Maksimal pilih 3 jadwal per minggu!");
            setSelectedSlots(prev => [...prev, { day, time }]);
        }
    };

    const handleCheckout = async () => {
        if (!locationType) return toast.error("Pilih metode belajar!");
        if (!classType) return toast.error("Pilih tipe kelas!");
        if (locationType === 'offline' && !selectedLocation) return toast.error("Pilih lokasi belajar!");
        if (classType === 'private' && selectedSlots.length === 0) return toast.error("Pilih minimal 1 jadwal belajar!");
        
        const token = localStorage.getItem("token");
        if (!token) { toast.error("Sesi habis. Silakan login kembali."); navigate("/login"); return; }
        
        setIsSubmitting(true);
        try {
            // [LOGIKA BARU] Menangani Lokasi Rumah Siswa
            let locationIdToSend = null;
            let noteToSend = "";

            if (locationType === 'offline' && selectedLocation) {
                if (selectedLocation.type === 'student_home') {
                    // Jika pilih rumah sendiri, location_id NULL, tapi kirim info di notes (atau sesuai backend)
                    locationIdToSend = null;
                    noteToSend = `Lokasi Belajar: RUMAH SISWA (${selectedLocation.address})`;
                } else {
                    // Jika pilih lokasi guru
                    locationIdToSend = selectedLocation.id;
                }
            }

            const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/checkout`, {
                product_id: selectedSubject.id,
                type: classType === 'private' ? 'Privat' : 'Grup',
                method: locationType,
                location_id: locationIdToSend, // Bisa null jika rumah siswa
                notes: noteToSend,             // Kirim info alamat di sini
                schedules: (classType === 'private') ? selectedSlots : [],
                total_sessions: sessionCount, 
                amount: finalPrice
            }, { headers: { Authorization: `Bearer ${token}` } });
            
            onClose();
            const scheduleString = selectedSlots.map(s => `${s.day} ${s.time}`).join(', ');
            navigate("/payment", { 
                state: {
                    orderId: response.data.order_id, invoiceId: response.data.order_number, tutorName: tutor.name,
                    subject: selectedSubject.name, type: `${locationType.toUpperCase()} - ${classType.toUpperCase()} (${sessionCount}x Pertemuan)`,
                    price: response.data.amount, scheduleInfo: scheduleString, createdAt: response.data.created_at
                }
            });
        } catch (error: any) { 
            toast.error(error.response?.data?.message || "Gagal membuat pesanan."); 
        } finally { setIsSubmitting(false); }
    };

    const activeDays = schedules.filter(s => s.is_active);
    const currentDaySchedule = activeDays.find(s => s.day === viewingDay);
    const activeSlots = currentDaySchedule?.slots || [];
    const isButtonDisabled = !locationType || !classType || isSubmitting || (locationType === 'offline' && !selectedLocation) || (classType === 'private' && selectedSlots.length === 0) || finalPrice === 0;

    return (
        <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/70 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white w-full md:max-w-2xl rounded-t-[2.5rem] md:rounded-[3rem] shadow-2xl flex flex-col max-h-[92vh] relative overflow-hidden ring-1 ring-white/60">
                
                {/* HEADER */}
                <div className="px-8 py-6 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex justify-between items-center border-b border-slate-100/50 supports-[backdrop-filter]:bg-white/60">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 shadow-md">
                                <ShieldCheck size={10} className="text-emerald-400"/> Official Booking
                            </span>
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 leading-tight tracking-tight">{selectedSubject.name}</h2>
                        <p className="text-sm text-slate-500 font-medium">Bersama Mentor <span className="text-indigo-600 font-bold">{tutor.name}</span></p>
                    </div>
                    <button onClick={onClose} className="group w-10 h-10 flex items-center justify-center bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-full transition-all duration-300 border border-slate-100 hover:border-rose-100 shadow-sm active:scale-90">
                        <X size={22} className="group-hover:rotate-90 transition-transform"/>
                    </button>
                </div>

                {/* CONTENT */}
                <div className="px-8 pb-40 overflow-y-auto space-y-12 custom-scrollbar pt-8">
                    
                    {/* 1. METODE BELAJAR */}
                    <section>
                        <h3 className="text-xs font-bold text-slate-400 mb-5 flex items-center gap-2 uppercase tracking-widest pl-1">
                            <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-[10px]">01</span> 
                            Pilih Metode
                        </h3>
                        <div className="grid grid-cols-2 gap-5">
                            <div onClick={() => selectedSubject.is_online && setLocationType('online')} className={`relative group p-1 rounded-[2rem] cursor-pointer transition-all duration-300 active:scale-[0.98] ${locationType === 'online' ? 'shadow-[0_10px_40px_-10px_rgba(79,70,229,0.3)]' : ''}`}>
                                <div className={`absolute inset-0 rounded-[2rem] bg-gradient-to-r from-indigo-500 to-blue-500 opacity-0 transition-opacity duration-300 ${locationType === 'online' ? 'opacity-100' : 'group-hover:opacity-10'}`}></div>
                                <div className="relative h-full bg-white rounded-[1.9rem] p-5 flex flex-col items-center gap-3 border border-slate-100">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${locationType === 'online' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-300 scale-110' : 'bg-slate-50 text-slate-400'}`}>
                                        <Video size={26}/>
                                    </div>
                                    <div className="text-center">
                                        <span className={`font-black text-sm block ${locationType === 'online' ? 'text-indigo-700' : 'text-slate-700'}`}>Online Class</span>
                                        <span className="text-[11px] text-slate-500">Via Zoom / GMeet</span>
                                    </div>
                                    {locationType === 'online' && <div className="absolute top-4 right-4 text-indigo-500 animate-in zoom-in"><CheckCircle2 size={20} className="fill-indigo-100"/></div>}
                                </div>
                            </div>
                            
                            <div onClick={() => selectedSubject.is_offline && setLocationType('offline')} className={`relative group p-1 rounded-[2rem] cursor-pointer transition-all duration-300 active:scale-[0.98] ${locationType === 'offline' ? 'shadow-[0_10px_40px_-10px_rgba(16,185,129,0.3)]' : ''}`}>
                                <div className={`absolute inset-0 rounded-[2rem] bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 transition-opacity duration-300 ${locationType === 'offline' ? 'opacity-100' : 'group-hover:opacity-10'}`}></div>
                                <div className="relative h-full bg-white rounded-[1.9rem] p-5 flex flex-col items-center gap-3 border border-slate-100">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${locationType === 'offline' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-300 scale-110' : 'bg-slate-50 text-slate-400'}`}>
                                        <MapPin size={26}/>
                                    </div>
                                    <div className="text-center">
                                        <span className={`font-black text-sm block ${locationType === 'offline' ? 'text-emerald-700' : 'text-slate-700'}`}>Tatap Muka</span>
                                        <span className="text-[11px] text-slate-500">Datang ke Lokasi</span>
                                    </div>
                                    {locationType === 'offline' && <div className="absolute top-4 right-4 text-emerald-500 animate-in zoom-in"><CheckCircle2 size={20} className="fill-emerald-100"/></div>}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 2. TIPE KELAS */}
                    {locationType && (
                        <section className="animate-in slide-in-from-bottom-4 duration-500 delay-75">
                            <h3 className="text-xs font-bold text-slate-400 mb-5 flex items-center gap-2 uppercase tracking-widest pl-1">
                                <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-[10px]">02</span> 
                                Tipe Kelas
                            </h3>
                            <div className="flex gap-4">
                                {[
                                    { id: 'private', label: 'Privat', icon: User, desc: '1 Siswa' },
                                    { id: 'group', label: 'Grup', icon: Users, desc: '2-5 Siswa' }
                                ].map(type => (
                                    <div key={type.id} onClick={() => { setClassType(type.id as any); setSessionCount(4); }} className={`flex-1 py-4 px-6 rounded-3xl border-2 cursor-pointer flex items-center justify-between transition-all duration-300 active:scale-[0.98] ${classType === type.id ? 'border-slate-900 bg-slate-900 text-white shadow-xl' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-300'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-full ${classType === type.id ? 'bg-white/20' : 'bg-slate-100'}`}><type.icon size={16}/></div>
                                            <span className="font-bold text-sm">{type.label}</span>
                                        </div>
                                        <span className={`text-[10px] font-bold opacity-70`}>{type.desc}</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* 3. PAKET BELAJAR */}
                    {classType && (
                        <section className="animate-in slide-in-from-bottom-4 duration-500 delay-150">
                            <h3 className="text-xs font-bold text-slate-400 mb-6 flex items-center gap-2 uppercase tracking-widest pl-1">
                                <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-[10px]">03</span> 
                                Pilih Paket
                            </h3>
                            <div className="grid grid-cols-1 gap-6">
                                {[4, 8, 12].map(count => {
                                    let price = 0;
                                    const mode = locationType === 'online' ? 'online' : 'offline';
                                    const suffix = classType === 'group' ? '_group' : '';
                                    price = Number(selectedSubject[`price_${mode}${suffix}_${count}`]);
                                    if (!price) { const unitPrice = Number(selectedSubject[`price_${mode}${classType === 'group' ? '_group' : '_private'}`]); price = unitPrice * count; }
                                    if(price === 0) return null; 

                                    const isActive = sessionCount === count;
                                    let config = { bg: '', border: '', iconBg: '', textMain: '', badge: null, glow: '', ring: '' };
                                    if (count === 4) { 
                                        config = { bg: isActive ? 'bg-blue-50/50' : 'bg-white', border: isActive ? 'border-blue-500' : 'border-slate-200', iconBg: isActive ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600', textMain: isActive ? 'text-blue-900' : 'text-slate-800', ring: isActive ? 'ring-4 ring-blue-500/10' : '', glow: '', badge: <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-md flex items-center gap-1"><Zap size={10}/> Starter</span> };
                                    } else if (count === 8) { 
                                        config = { bg: isActive ? 'bg-violet-50/50' : 'bg-white', border: isActive ? 'border-violet-500' : 'border-slate-200', iconBg: isActive ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-600', textMain: isActive ? 'text-violet-900' : 'text-slate-800', ring: isActive ? 'ring-4 ring-violet-500/20' : '', glow: isActive ? 'shadow-[0_0_30px_-5px_rgba(139,92,246,0.5)]' : '', badge: <div className="absolute -top-3 right-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg shadow-violet-500/40 flex items-center gap-1 animate-pulse"><Sparkles size={10} className="text-yellow-300"/> PALING LARIS</div> };
                                    } else if (count === 12) { 
                                        config = { bg: isActive ? 'bg-amber-50/50' : 'bg-white', border: isActive ? 'border-amber-500' : 'border-slate-200', iconBg: isActive ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' : 'bg-amber-50 text-amber-600', textMain: isActive ? 'text-amber-900' : 'text-slate-800', ring: isActive ? 'ring-4 ring-amber-500/20' : '', glow: isActive ? 'shadow-[0_0_30px_-5px_rgba(245,158,11,0.5)]' : '', badge: <div className="absolute -top-3 right-6 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg shadow-amber-500/40 flex items-center gap-1"><Crown size={10} className="fill-white"/> ULTIMATE</div> };
                                    }

                                    return (
                                        <div key={count} onClick={() => setSessionCount(count)} className={`relative group transition-all duration-300 ${isActive ? 'z-10 scale-[1.02]' : 'hover:scale-[1.01]'}`}>
                                            {config.glow && <div className={`absolute inset-0 rounded-[2rem] ${config.glow} transition-opacity duration-500`}></div>}
                                            <div className={`relative p-5 rounded-[2rem] border-2 cursor-pointer flex justify-between items-center transition-all duration-300 ${config.bg} ${config.border} ${config.ring} ${!isActive && 'hover:border-slate-300 hover:shadow-sm'}`}>
                                                {count !== 4 && config.badge}
                                                <div className="flex items-center gap-5">
                                                    <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black text-xl shadow-sm transition-all duration-300 ${config.iconBg}`}>
                                                        {count}
                                                        <span className="text-[9px] font-bold uppercase opacity-70">Sesi</span>
                                                    </div>
                                                    <div>
                                                        <span className={`font-black text-lg block mb-1 ${config.textMain}`}>
                                                            {count === 4 ? 'Paket Basic' : count === 8 ? 'Paket Pro' : 'Paket Master'}
                                                        </span>
                                                        {count === 4 && config.badge}
                                                        {count === 8 && <span className="text-[10px] text-slate-500">Pilihan favorit siswa</span>}
                                                        {count === 12 && <span className="text-[10px] text-slate-500">Kurikulum terlengkap</span>}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`font-black text-xl block ${isActive ? config.textMain : 'text-slate-700'}`}>{fmt(price)}</span>
                                                    <span className="text-[10px] text-slate-400">Total Harga</span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    )}

                    {/* 4. LOKASI (Offline) - [MODIFIKASI] MENAMPILKAN ALAMAT MURID */}
                    {locationType === 'offline' && (
                        <section className="animate-in slide-in-from-bottom-4 duration-500 delay-200">
                            <h3 className="text-xs font-bold text-slate-400 mb-5 flex items-center gap-2 uppercase tracking-widest pl-1">
                                <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-[10px]">{classType ? '04' : '03'}</span> 
                                Pilih Lokasi
                            </h3>
                            <div className="space-y-3">
                                
                                {/* A. OPSI RUMAH MURID (JIKA ADA) */}
                                {currentUser && currentUser.address && (
                                    <div 
                                        onClick={() => setSelectedLocation({ type: 'student_home', address: currentUser.address, id: 'home' })}
                                        className={`p-4 rounded-[1.5rem] border-2 cursor-pointer flex gap-4 items-center transition-all duration-300 active:scale-[0.99] ${selectedLocation?.type === 'student_home' ? 'border-orange-500 bg-orange-50/20 shadow-md shadow-orange-100' : 'border-slate-100 bg-white hover:border-slate-300 hover:shadow-sm'}`}
                                    >
                                        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl overflow-hidden shrink-0 shadow-inner flex items-center justify-center">
                                            <Home size={24} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-sm truncate text-slate-900">Rumah Saya</h4>
                                            <p className="text-[10px] text-slate-500 truncate">{currentUser.address}</p>
                                        </div>
                                        {selectedLocation?.type === 'student_home' && <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-200 animate-in zoom-in"><CheckCircle2 size={16}/></div>}
                                    </div>
                                )}

                                {/* B. OPSI LOKASI GURU */}
                                <p className="text-[10px] font-bold text-slate-400 uppercase mt-4 mb-2 pl-1">Lokasi Guru</p>
                                {tutor.locations?.length > 0 ? tutor.locations.map((loc: any) => (
                                    <div key={loc.id} onClick={() => setSelectedLocation(loc)} className={`p-4 rounded-[1.5rem] border-2 cursor-pointer flex gap-4 items-center transition-all duration-300 active:scale-[0.99] ${selectedLocation?.id === loc.id && selectedLocation?.type !== 'student_home' ? 'border-emerald-500 bg-emerald-50/20 shadow-md shadow-emerald-100' : 'border-slate-100 bg-white hover:border-slate-300 hover:shadow-sm'}`}>
                                        <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden shrink-0 shadow-inner">
                                            {loc.image_url ? <img src={loc.image_url} className="w-full h-full object-cover"/> : <Store className="m-auto mt-3 text-slate-300" size={20}/>}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-sm truncate text-slate-900">{loc.name}</h4>
                                            <p className="text-[10px] text-slate-500 truncate">{loc.city}</p>
                                        </div>
                                        {selectedLocation?.id === loc.id && selectedLocation?.type !== 'student_home' && <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-200 animate-in zoom-in"><CheckCircle2 size={16}/></div>}
                                    </div>
                                )) : <p className="text-sm text-gray-400 italic text-center py-4 bg-slate-50 rounded-2xl border border-dashed">Guru belum mengatur lokasi.</p>}
                            </div>
                        </section>
                    )}

                    {/* 5. JADWAL (STRIPED PATTERN FOR BOOKED) */}
                    {classType === 'private' && (
                        <section className="animate-in slide-in-from-bottom-4 duration-500 delay-300">
                             <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xs font-bold text-slate-400 flex items-center gap-2 uppercase tracking-widest pl-1">
                                    <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center text-[10px]">{locationType === 'offline' ? '05' : '04'}</span> 
                                    Jadwal (Max 3)
                                </h3>
                                <span className={`text-[10px] font-bold px-3 py-1 rounded-full transition-all ${selectedSlots.length > 0 ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'bg-slate-100 text-slate-400'}`}>
                                    {selectedSlots.length}/3 Dipilih
                                </span>
                             </div>
                             
                             {isLoadingSchedule ? (
                                 <div className="flex flex-col items-center justify-center py-10 gap-3 text-slate-400">
                                     <Loader2 className="animate-spin text-indigo-500" size={28}/> 
                                     <span className="text-xs font-medium animate-pulse">Memuat ketersediaan...</span>
                                 </div>
                             ) : activeDays.length === 0 ? (
                                 <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400">Belum ada jadwal tersedia.</div>
                             ) : (
                                 <div className="space-y-5">
                                     <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar snap-x px-1">
                                         {activeDays.map((sch) => (
                                             <button key={sch.day} onClick={() => setViewingDay(sch.day)} className={`snap-center px-6 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-300 border active:scale-95 ${viewingDay === sch.day ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}>
                                                 {sch.day}
                                                 {selectedSlots.some(s => s.day === sch.day) && <span className="ml-2 w-1.5 h-1.5 rounded-full bg-green-400 inline-block align-middle shadow-[0_0_8px_#4ade80]"></span>}
                                             </button>
                                         ))}
                                     </div>

                                     {viewingDay && (
                                         <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 animate-in fade-in zoom-in duration-300">
                                             {activeSlots.length > 0 ? activeSlots.map((slotObj: any) => {
                                                 const isSelected = selectedSlots.some(s => s.day === viewingDay && s.time === slotObj.time);
                                                 const isBooked = slotObj.is_booked;
                                                 const bookedStyle = "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed pointer-events-none bg-[image:repeating-linear-gradient(45deg,transparent,transparent_5px,#e2e8f0_5px,#e2e8f0_7px)] opacity-60";

                                                 return (
                                                     <button key={slotObj.time} onClick={() => toggleSlot(viewingDay, slotObj.time, isBooked)} disabled={isBooked} className={`relative h-12 rounded-xl text-xs font-bold border transition-all duration-200 flex items-center justify-center gap-2 overflow-hidden active:scale-95 ${isBooked ? bookedStyle : isSelected ? 'bg-slate-900 border-slate-900 text-white shadow-md ring-2 ring-offset-2 ring-slate-900' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-600 hover:shadow-sm'}`}>
                                                         {isSelected ? <CheckCircle2 size={14} className="text-green-400"/> : !isBooked && <Clock size={14} className="opacity-40"/>}
                                                         <span className="relative z-10">{slotObj.time}</span>
                                                     </button>
                                                 )
                                             }) : <p className="col-span-4 text-center py-4 text-xs text-slate-400 italic">Tidak ada slot waktu.</p>}
                                         </div>
                                     )}
                                 </div>
                             )}
                        </section>
                    )}
                </div>

                {/* FOOTER */}
                <div className="absolute bottom-0 w-full p-6 bg-white/90 backdrop-blur-xl border-t border-slate-100 z-40 flex items-center justify-between shadow-[0_-15px_40px_-10px_rgba(0,0,0,0.05)]">
                    <div>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1"><Sparkles size={10}/> Total Investasi</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">{finalPrice > 0 ? fmt(finalPrice) : 'Rp 0'}</p>
                    </div>
                    <button onClick={handleCheckout} disabled={isButtonDisabled} className="relative overflow-hidden h-14 pl-8 pr-6 rounded-[1.5rem] bg-gradient-to-r from-slate-900 to-slate-800 text-white font-bold text-sm flex items-center gap-3 shadow-xl shadow-slate-300 hover:shadow-slate-400 hover:scale-[1.02] active:scale-95 transition-all duration-300 disabled:from-slate-100 disabled:to-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed group">
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[120%] group-hover:translate-x-[120%] transition-transform duration-700 ease-in-out"></div>
                        <span className="relative z-10">{isSubmitting ? "Memproses..." : "Booking Sekarang"}</span>
                        {isSubmitting ? <Loader2 className="animate-spin relative z-10"/> : <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform"/>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookingModal;