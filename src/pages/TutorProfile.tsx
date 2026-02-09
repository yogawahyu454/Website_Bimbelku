import React, { useState, useEffect, lazy, Suspense } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import Navbar from "../components/Navbar"; // Navbar tetap Eager (dimuat langsung) agar LCP bagus
import { 
  Star, MapPin, ChevronLeft, Users, 
  Sparkles, CheckCircle2, Clock, 
  ChevronDown, Monitor, ShieldCheck, Store, Map, Layers, 
  Briefcase, Zap, GraduationCap, Laptop, Crown, ArrowRight, Tag, MessageCircle, Quote
} from "lucide-react";

// --- LAZY LOAD KOMPONEN BERAT / TIDAK PENTING DI AWAL ---
// Footer ada di bawah, tidak perlu dimuat saat user baru buka halaman
const Footer = lazy(() => import("../components/Footer"));
// Modal hidden by default, load hanya saat tombol ditekan
const BookingModal = lazy(() => import("../components/BookingModal"));

// Helper Format Rupiah
const formatRupiah = (num: number) => {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
};

// Komponen Loading Kecil untuk Footer/Modal
const SectionLoader = () => <div className="w-full h-20 bg-slate-100 animate-pulse rounded-xl" />;

const TutorProfile = () => {
  const { id } = useParams();
  const [tutor, setTutor] = useState<any>(null);
  const [globalCover, setGlobalCover] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // State Accordion Mapel
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);

  // State Modal
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [initialMode, setInitialMode] = useState<'online' | 'offline' | null>(null);

  useEffect(() => {
    // 1. Fetch Detail Guru
    const fetchTutorDetail = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/teachers/${id}`);
        const data = response.data.data;
        setTutor(data);
        if (data.products && data.products.length > 0) {
            setExpandedSubjectId(data.products[0].id);
        }
      } catch (error) {
        console.error(error);
        toast.error("Gagal memuat profil guru.");
      } finally {
        setIsLoading(false);
      }
    };

    // 2. Fetch Global Cover
    const fetchGlobalCover = async () => {
        try {
            const res = await axios.get("http://127.0.0.1:8000/api/settings/teacher-cover");
            if (res.data.url) {
                setGlobalCover(res.data.url);
            }
        } catch (error) {
            console.error("Gagal memuat cover global", error);
        }
    };

    if (id) {
        fetchTutorDetail();
        fetchGlobalCover();
    }
  }, [id]);

  const toggleSubject = (id: string) => {
    setExpandedSubjectId(expandedSubjectId === id ? null : id);
  };

  const handleBook = (product: any, mode: 'online' | 'offline') => {
      setSelectedProduct(product);
      setInitialMode(mode);
      setIsBookingModalOpen(true);
  };

  const getIconColorClass = (index: number) => {
    const colors = ['bg-blue-600', 'bg-purple-600', 'bg-emerald-500', 'bg-orange-500', 'bg-rose-500'];
    return colors[index % colors.length];
  };

  // --- LOGIKA HARGA PAKET ---
  const getPackagePrice = (product: any, mode: 'online' | 'offline', type: 'private' | 'group', count: number) => {
      const suffix = type === 'group' ? '_group' : '';
      const key = `price_${mode}${suffix}_${count}`;
      
      let price = Number(product[key]);

      if (!price) {
          const baseKey = `price_${mode}${type === 'group' ? '_group' : '_private'}`;
          const basePrice = Number(product[baseKey]);
          if (basePrice) {
              price = basePrice * count;
          } else {
              price = 0;
          }
      }
      return price;
  };

  const renderPackageItem = (count: number, price: number, label: string) => {
      if (price === 0) return null;
      let style = "bg-white border-slate-100 text-slate-600";
      let badgeIcon = <Tag size={10}/>;
      let badgeText = "Paket Hemat";
      
      if (count === 4) badgeText = "Starter";
      if (count === 8) { 
          style = "bg-purple-50/60 border-purple-200 text-purple-800 shadow-sm"; 
          badgeIcon = <Sparkles size={10} className="text-purple-600"/>;
          badgeText = "Best Value";
      }
      if (count === 12) { 
          style = "bg-amber-50/60 border-amber-200 text-amber-800 shadow-sm"; 
          badgeIcon = <Crown size={10} className="text-amber-600"/>;
          badgeText = "Ultimate";
      }

      return (
          <div key={count} className={`flex justify-between items-center p-3.5 rounded-xl border transition-all hover:scale-[1.02] cursor-default ${style}`}>
              <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="font-black text-sm">{count} Sesi</span>
                      {count > 4 && <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 bg-white/50 rounded-md flex items-center gap-1 border border-black/5">{badgeIcon} {badgeText}</span>}
                  </div>
                  <span className="text-[10px] opacity-70 font-medium">{label}</span>
              </div>
              <span className="font-black text-base">{formatRupiah(price)}</span>
          </div>
      );
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center animate-pulse">
            <div className="w-16 h-16 bg-indigo-100 rounded-full mb-4 flex items-center justify-center">
                <Sparkles className="text-indigo-600 animate-bounce" size={32}/>
            </div>
            <div className="h-4 w-32 bg-slate-200 rounded-full"></div>
        </div>
    </div>
  );

  if (!tutor) return <div className="min-h-screen flex items-center justify-center">Guru tidak ditemukan.</div>;

  const products = tutor.products || [];
  const locations = tutor.locations || []; 
  const photoUrl = tutor.avatar || "https://via.placeholder.com/150";
  const coverUrl = globalCover || "";

  const hasOnline = products.some((p: any) => p.is_online);
  const hasOffline = products.some((p: any) => p.is_offline);
  const totalSubjects = products.length;
  const hasPrivate = products.some((p:any) => p.price_online_private > 0 || p.price_offline_private > 0);
  const hasGroup = products.some((p:any) => p.price_online_group > 0 || p.price_offline_group > 0);

  // Data Reviews dari Backend
  const reviews = tutor.reviews || [];
  const ratingAvg = tutor.rating_avg || 5.0;
  const ratingCount = tutor.rating_count || 0;

  let learningModeText = "Tatap Muka";
  if (hasOnline && hasOffline) learningModeText = "Hybrid";
  else if (hasOnline) learningModeText = "Online Only";

  let classTypeText = "Privat";
  if (hasPrivate && hasGroup) classTypeText = "Privat & Grup";
  else if (hasGroup) classTypeText = "Kelas Kelompok";

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Navbar />

      <main className="animate-in fade-in duration-700">
        
        {/* --- HERO COVER (LCP ELEMENT - EAGER LOADING) --- */}
        <div className="relative h-[400px] w-full overflow-hidden bg-slate-200 group">
             <img 
                src={coverUrl} 
                alt="Cover" 
                loading="eager" // PRIORITAS UTAMA
                decoding="sync"
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
             />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-900/20 to-transparent"></div>
             <div className="absolute top-8 left-0 w-full container mx-auto px-4 max-w-7xl z-20">
                <Link to="/search" className="inline-flex items-center gap-2 text-white bg-black/30 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 hover:bg-black/50 transition-all font-bold text-sm shadow-lg group">
                    <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform"/> Kembali Cari Guru
                </Link>
             </div>
        </div>

        {/* --- KONTEN UTAMA --- */}
        <div className="container mx-auto px-4 max-w-7xl -mt-32 relative z-10 pb-24">
            <div className="flex flex-col xl:flex-row gap-8 items-start">
                
                {/* === KOLOM KIRI (PROFIL) === */}
                <div className="flex-1 w-full space-y-8 min-w-0">
                    <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100 relative">
                        {/* Header Profil */}
                        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start -mt-24 md:-mt-28">
                            <div className="relative shrink-0">
                                <div className="w-40 h-40 md:w-52 md:h-52 rounded-[2.5rem] p-2 bg-white shadow-2xl rotate-2 hover:rotate-0 transition duration-500">
                                    <img 
                                        src={photoUrl} 
                                        alt={tutor.name} 
                                        loading="eager" // FOTO GURU PENTING
                                        decoding="sync"
                                        className="w-full h-full object-cover rounded-[2rem] bg-slate-50" 
                                    />
                                </div>
                                <div className="absolute -bottom-2 -right-2">
                                    <div className="bg-emerald-500 text-white p-3 rounded-2xl shadow-lg shadow-emerald-200 border-4 border-white animate-bounce">
                                        <CheckCircle2 size={24}/>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 w-full pt-12 md:pt-20 text-center md:text-left">
                                <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-4">
                                    {tutor.name}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                                    <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-md shadow-indigo-200">
                                        {tutor.title || "Tutor Profesional"}
                                    </span>
                                    {/* Gunakan Rating Realtime */}
                                    <div className="px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-full text-xs font-black flex items-center gap-1 border border-yellow-100 shadow-sm">
                                        <Star size={14} className="fill-yellow-500 text-yellow-500"/> {ratingAvg} ({ratingCount})
                                    </div>
                                    {hasOnline && <div className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-bold flex items-center gap-1 border border-blue-100"><Monitor size={14}/> Online</div>}
                                    {hasOffline && <div className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold flex items-center gap-1 border border-emerald-100"><Users size={14}/> Offline</div>}
                                </div>

                                <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
                                     <div className="px-4 py-2 bg-slate-50 rounded-xl text-slate-500 text-xs font-bold flex items-center gap-2 border border-slate-100"><MapPin size={16}/> {tutor.location || "Indonesia"}</div>
                                     <div className="px-4 py-2 bg-slate-50 rounded-xl text-slate-500 text-xs font-bold flex items-center gap-2 border border-slate-100"><Clock size={16}/> {tutor.experience ? `${tutor.experience} Tahun Pengalaman` : "Expert Tutor"}</div>
                                </div>
                            </div>
                        </div>

                        {/* Tentang Saya */}
                        <div className="mt-10 pt-8 border-t border-slate-100">
                            <h3 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2"><Sparkles size={24} className="text-indigo-600"/> Tentang Saya</h3>
                            <p className="text-slate-600 leading-loose text-base whitespace-pre-line text-justify">
                                {tutor.about || "Halo! Saya adalah pengajar berdedikasi yang siap membantu Anda mencapai potensi terbaik."}
                            </p>
                        </div>

                        {/* Ringkasan */}
                        <div className="mt-10 pt-10 border-t border-slate-100">
                            <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2"><Briefcase size={24} className="text-indigo-600"/> Ringkasan Profesional</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center hover:bg-white hover:shadow-md transition-all">
                                    <div className="w-10 h-10 mx-auto bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-3"><Layers size={20}/></div>
                                    <h4 className="font-black text-slate-800 text-2xl">{totalSubjects}</h4>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Mata Pelajaran</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center hover:bg-white hover:shadow-md transition-all">
                                    <div className="w-10 h-10 mx-auto bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-3"><Laptop size={20}/></div>
                                    <h4 className="font-bold text-slate-800 text-sm leading-tight mb-1">{learningModeText}</h4>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Mode Belajar</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center hover:bg-white hover:shadow-md transition-all">
                                    <div className="w-10 h-10 mx-auto bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-3"><Users size={20}/></div>
                                    <h4 className="font-bold text-slate-800 text-sm leading-tight mb-1">{classTypeText}</h4>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Tipe Kelas</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center hover:bg-white hover:shadow-md transition-all">
                                    <div className="w-10 h-10 mx-auto bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-3"><GraduationCap size={20}/></div>
                                    <h4 className="font-bold text-slate-800 text-sm leading-tight mb-1">Terverifikasi</h4>
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Kualifikasi</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Lokasi Mengajar - (LAZY IMAGE) */}
                    {locations.length > 0 && (
                        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100">
                            <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2"><Store size={24} className="text-emerald-500"/> Lokasi Mengajar (Offline)</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {locations.map((loc: any) => (
                                    <div key={loc.id} className="flex items-start gap-5 p-5 rounded-[2rem] border-2 border-slate-50 bg-slate-50/30 hover:bg-white hover:border-emerald-400 hover:shadow-lg transition-all cursor-default group">
                                        <div className="w-20 h-20 bg-slate-200 rounded-2xl shrink-0 overflow-hidden relative shadow-md">
                                            {loc.image_url ? 
                                                <img 
                                                    src={loc.image_url} 
                                                    alt={loc.name} 
                                                    loading="lazy" 
                                                    decoding="async"
                                                    className="w-full h-full object-cover"
                                                /> : 
                                                <MapPin size={24} className="m-auto mt-6 text-slate-400"/>
                                            }
                                        </div>
                                        <div className="flex-1 min-w-0 py-1">
                                            <h4 className="font-bold text-slate-800 text-base truncate">{loc.name}</h4>
                                            <p className="text-sm text-slate-500 font-medium mb-1">{loc.city}</p>
                                            <p className="text-xs text-slate-400 leading-snug line-clamp-2 mb-2 font-medium">{loc.address}</p>
                                            {loc.maps_link && <a href={loc.maps_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 bg-white rounded-lg text-[10px] font-black text-indigo-600 border border-slate-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm uppercase tracking-widest">Lihat Peta <Map size={12}/></a>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* === SECTION RATING & REVIEW === */}
                    <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-2">
                                    <MessageCircle size={24} className="text-yellow-500"/> Ulasan Siswa
                                </h3>
                                <p className="text-slate-500 text-sm">Apa kata mereka yang sudah belajar bersama {tutor.name.split(' ')[0]}?</p>
                            </div>
                            
                            {/* Score Card Besar */}
                            <div className="flex items-center gap-4 bg-yellow-50 p-4 rounded-3xl border border-yellow-100">
                                <div className="text-center">
                                    <h4 className="text-4xl font-black text-yellow-600 leading-none">{ratingAvg}</h4>
                                    <div className="flex text-yellow-400 mt-1 justify-center">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={12} fill={i < Math.floor(ratingAvg) ? "currentColor" : "none"} className={i < Math.floor(ratingAvg) ? "" : "text-yellow-200"}/>
                                        ))}
                                    </div>
                                </div>
                                <div className="h-10 w-px bg-yellow-200 mx-2"></div>
                                <div className="text-xs font-bold text-yellow-800 uppercase tracking-widest">
                                    {ratingCount} <br/> Ulasan
                                </div>
                            </div>
                        </div>

                        {reviews.length > 0 ? (
                            // [MODIFIED] Logic Scrollbar internal jika review > 5
                            <div className={`grid grid-cols-1 gap-6 ${reviews.length > 5 ? 'max-h-[600px] overflow-y-auto pr-4 custom-scrollbar' : ''}`}>
                                {reviews.map((review: any) => (
                                    <div key={review.id} className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-2xl bg-slate-200 overflow-hidden shadow-sm">
                                                    <img 
                                                        src={review.student_avatar} 
                                                        alt={review.student_name} 
                                                        loading="lazy" 
                                                        decoding="async"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div>
                                                    <h5 className="font-bold text-slate-900 text-sm">{review.student_name}</h5>
                                                    <span className="text-xs text-slate-400 font-medium">{review.created_at}</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={14} className={i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"}/>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <Quote size={20} className="absolute -top-1 -left-1 text-slate-200 -z-10 transform -scale-x-100"/>
                                            <p className="text-slate-600 text-sm leading-relaxed italic pl-6">
                                                "{review.comment}"
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-slate-300">
                                    <MessageCircle size={32}/>
                                </div>
                                <h4 className="font-bold text-slate-500">Belum ada ulasan</h4>
                                <p className="text-xs text-slate-400 mt-1">Jadilah siswa pertama yang memberikan ulasan!</p>
                            </div>
                        )}
                    </div>

                </div>

                {/* === SIDEBAR KANAN (DAFTAR KELAS MODERN) === */}
                <div className="w-full xl:w-[420px] shrink-0 space-y-6 xl:sticky xl:top-24 mt-4 xl:mt-0">
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-indigo-100/50 border border-slate-100 flex flex-col h-full relative z-20 overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 -z-10 opacity-60"></div>
                        <div className="mb-6 pb-6 border-b border-slate-50">
                             <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-2"><Layers className="text-indigo-600" size={24}/> Daftar Kelas</h3>
                             <p className="text-sm text-slate-500 font-medium">Pilih mata pelajaran untuk melihat paket harga.</p>
                        </div>

                        <div className="space-y-4">
                            {products.length > 0 ? (
                                products.map((p: any, i: number) => {
                                    const isOpen = expandedSubjectId === p.id;
                                    const iconColor = getIconColorClass(i);
                                    
                                    return (
                                        <div key={p.id} className={`rounded-[2rem] border transition-all duration-300 overflow-hidden ${isOpen ? 'bg-white border-indigo-200 shadow-xl ring-4 ring-indigo-50' : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-md'}`}>
                                            <div onClick={() => toggleSubject(p.id)} className="p-5 flex justify-between items-center cursor-pointer select-none">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-full ${iconColor} text-white flex items-center justify-center font-black text-lg shadow-md`}>{p.name.charAt(0).toUpperCase()}</div>
                                                    <div>
                                                        <h4 className={`font-extrabold text-lg leading-tight transition-colors ${isOpen ? 'text-indigo-700' : 'text-slate-800'}`}>{p.name}</h4>
                                                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">Cek Paket & Harga 👇</p>
                                                    </div>
                                                </div>
                                                <div className={`p-2 rounded-full transition-all ${isOpen ? 'bg-indigo-50 text-indigo-600 rotate-180' : 'bg-slate-50 text-slate-400'}`}><ChevronDown size={20}/></div>
                                            </div>
                                            
                                            {isOpen && (
                                                <div className="px-5 pb-5 animate-in slide-in-from-top-4 fade-in duration-300">
                                                    <div className="pt-4 border-t border-slate-100 space-y-6">
                                                        
                                                        {/* --- SECTION ONLINE --- */}
                                                        {p.is_online && (
                                                            <div className="relative">
                                                                <div className="flex items-center gap-2 mb-3 text-indigo-600 font-black text-[10px] uppercase tracking-widest bg-indigo-50 px-3 py-1.5 rounded-lg w-fit border border-indigo-100"><Monitor size={14}/> Online (Zoom)</div>
                                                                
                                                                <div className="space-y-3">
                                                                    {/* Paket Privat Online */}
                                                                    {(p.price_online_private > 0 || p.price_online_4 > 0) && (
                                                                        <div>
                                                                            <p className="text-xs font-bold text-slate-400 mb-1">Paket Privat</p>
                                                                            {[4, 8, 12].map(count => {
                                                                                const price = getPackagePrice(p, 'online', 'private', count);
                                                                                return renderPackageItem(count, price, "Privat Intensif");
                                                                            })}
                                                                        </div>
                                                                    )}

                                                                    {/* Paket Grup Online */}
                                                                    {(p.price_online_group > 0 || p.price_online_group_4 > 0) && (
                                                                        <div className="mt-2 pt-2 border-t border-dashed border-slate-200">
                                                                            <p className="text-xs font-bold text-slate-400 mb-1">Paket Grup</p>
                                                                            {[4, 8, 12].map(count => {
                                                                                const price = getPackagePrice(p, 'online', 'group', count);
                                                                                return renderPackageItem(count, price, "Kelas Kelompok");
                                                                            })}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <button onClick={() => handleBook(p, 'online')} className="mt-4 w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold text-center shadow-lg shadow-blue-200/50 hover:shadow-blue-300/50 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 group">
                                                                    Booking Kelas Online <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>
                                                                </button>
                                                            </div>
                                                        )}

                                                        {/* --- SECTION OFFLINE --- */}
                                                        {p.is_offline && (
                                                            <div className="relative pt-6 border-t border-dashed border-slate-200">
                                                                <div className="flex items-center gap-2 mb-3 text-emerald-600 font-black text-[10px] uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-lg w-fit border border-emerald-100"><Users size={14}/> Offline (Tatap Muka)</div>
                                                                
                                                                <div className="space-y-3">
                                                                    {/* Paket Privat Offline */}
                                                                    {(p.price_offline_private > 0 || p.price_offline_4 > 0) && (
                                                                        <div>
                                                                            <p className="text-xs font-bold text-slate-400 mb-1">Paket Privat</p>
                                                                            {[4, 8, 12].map(count => {
                                                                                const price = getPackagePrice(p, 'offline', 'private', count);
                                                                                return renderPackageItem(count, price, "Privat Tatap Muka");
                                                                            })}
                                                                        </div>
                                                                    )}

                                                                    {/* Paket Grup Offline */}
                                                                    {(p.price_offline_group > 0 || p.price_offline_group_4 > 0) && (
                                                                        <div className="mt-2 pt-2 border-t border-dashed border-slate-200">
                                                                            <p className="text-xs font-bold text-slate-400 mb-1">Paket Grup</p>
                                                                            {[4, 8, 12].map(count => {
                                                                                const price = getPackagePrice(p, 'offline', 'group', count);
                                                                                return renderPackageItem(count, price, "Kelompok Tatap Muka");
                                                                            })}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <button onClick={() => handleBook(p, 'offline')} className="mt-4 w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl text-xs font-bold text-center shadow-lg shadow-emerald-200/50 hover:shadow-emerald-300/50 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 group">
                                                                    Booking Kelas Offline <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform"/>
                                                                </button>
                                                            </div>
                                                        )}

                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="py-16 px-6 rounded-[2.5rem] bg-slate-50 border-2 border-dashed border-slate-200 text-center flex flex-col items-center gap-3">
                                     <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400"><Zap size={24}/></div>
                                     <p className="text-sm text-slate-500 font-bold leading-relaxed">Belum ada kelas yang tersedia.</p>
                                </div>
                            )}
                        </div>
                        <div className="mt-8 flex items-center justify-center gap-2 text-[10px] text-slate-400 font-black bg-slate-50 py-4 rounded-2xl border border-slate-100 uppercase tracking-widest shadow-inner">
                             <ShieldCheck size={14} className="text-emerald-500"/> Transaksi Aman & Terverifikasi
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* --- SUSPENSE WRAPPER UNTUK KOMPONEN LAZY --- */}
        <Suspense fallback={null}>
            <BookingModal 
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                tutor={tutor}
                selectedSubject={selectedProduct}
                initialMode={initialMode} 
            />
        </Suspense>

      </main>
      
      {/* Footer di-Lazy Load dengan Skeleton Loading */}
      <Suspense fallback={<div className="container mx-auto py-8"><SectionLoader/></div>}>
        <Footer />
      </Suspense>

      {/* CSS untuk Scrollbar Kustom agar rapi */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #cbd5e1; 
            border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8; 
        }
      `}</style>
    </div>
  );
};

export default TutorProfile;