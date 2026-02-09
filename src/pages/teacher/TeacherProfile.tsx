import React, { useState, useRef, useEffect } from 'react';
import TeacherLayout from "../../components/TeacherLayout";
import { 
  Camera, Save, MapPin, Edit2, BookOpen, Check, 
  Settings, Plus, Trash2, X, Loader2, User,
  Users, Clock, Monitor, Store, Eye, Layers, Package, ChevronDown, Tag
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

export default function TeacherProfile() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  // [REMOVED] coverInputRef tidak lagi dibutuhkan
  
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [previewLocation, setPreviewLocation] = useState<any>(null);
  const [openSubjectId, setOpenSubjectId] = useState<string | null>(null);

  const [availableLocations, setAvailableLocations] = useState<any[]>([]);

  // [BARU] State untuk menyimpan cover global dari Admin
  const [globalCover, setGlobalCover] = useState<string | null>(null);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    title: "",            
    location: "", 
    experience: "", 
    bio: "",
    photo: "",            
    // cover: "", // [REMOVED] Tidak lagi pakai cover dari user profile            
    photoFile: null as File | null, 
    // coverFile: null as File | null, // [REMOVED] Tidak ada upload cover
    products: [] as any[],
    selectedLocationIds: [] as number[] 
  });

  useEffect(() => {
    fetchProfileAndLocations();
  }, []);

  const fetchProfileAndLocations = async () => {
    try {
      const token = localStorage.getItem("token");
      
      // 1. Fetch Locations
      const locResponse = await axios.get("http://127.0.0.1:8000/api/locations");
      setAvailableLocations(locResponse.data);

      // 2. [BARU] Fetch Global Cover dari Admin
      try {
          const coverRes = await axios.get("http://127.0.0.1:8000/api/settings/teacher-cover");
          if (coverRes.data.url) {
              setGlobalCover(coverRes.data.url);
          }
      } catch (err) {
          console.error("Gagal load cover admin", err);
      }

      // 3. Fetch User Profile
      const response = await axios.get("http://127.0.0.1:8000/api/teacher/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });

      const { user, profile: userProfile } = response.data;
      
      const loadedProducts = (userProfile.subjects || []).map((sub: any) => ({
          id: sub.id,
          name: sub.name,
          // Regular
          price_online_private: Number(sub.price_online_private) || Number(sub.price_online) || 0,
          price_online_group: Number(sub.price_online_group) || 0,
          price_offline_private: Number(sub.price_offline_private) || Number(sub.price_offline) || 0,
          price_offline_group: Number(sub.price_offline_group) || 0,
          
          // Paket Privat
          price_online_4: Number(sub.price_online_4) || 0,
          price_online_8: Number(sub.price_online_8) || 0,
          price_online_12: Number(sub.price_online_12) || 0,
          price_offline_4: Number(sub.price_offline_4) || 0,
          price_offline_8: Number(sub.price_offline_8) || 0,
          price_offline_12: Number(sub.price_offline_12) || 0,

          // Paket Grup
          price_online_group_4: Number(sub.price_online_group_4) || 0,
          price_online_group_8: Number(sub.price_online_group_8) || 0,
          price_online_group_12: Number(sub.price_online_group_12) || 0,
          price_offline_group_4: Number(sub.price_offline_group_4) || 0,
          price_offline_group_8: Number(sub.price_offline_group_8) || 0,
          price_offline_group_12: Number(sub.price_offline_group_12) || 0,

          is_online: sub.is_online ?? true,
          is_offline: sub.is_offline ?? true
      }));

      const selectedIds = user.selected_locations ? user.selected_locations.map((l: any) => l.id) : [];

      setProfile({
        name: user.name,
        email: user.email,
        title: userProfile.title || "",
        location: userProfile.location || "",
        experience: userProfile.experience || "",
        bio: userProfile.bio || "",
        photo: userProfile.photo ? `http://127.0.0.1:8000/storage/${userProfile.photo}` : "https://via.placeholder.com/150",
        // cover: removed
        photoFile: null,
        // coverFile: removed
        products: loadedProducts,
        selectedLocationIds: selectedIds 
      });

      if (loadedProducts.length > 0) {
        setOpenSubjectId(loadedProducts[0].id);
      }

    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat profil.");
    } finally {
      setIsLoading(false);
    }
  };

  // [MODIFIED] Hanya handle foto profil
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile((prev) => ({
          ...prev,
          photo: reader.result as string,      
          photoFile: file 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleLocation = (locId: number) => {
      if (!isEditing) return; 
      setProfile(prev => {
          const currentIds = prev.selectedLocationIds;
          if (currentIds.includes(locId)) {
              return { ...prev, selectedLocationIds: currentIds.filter(id => id !== locId) };
          } else {
              return { ...prev, selectedLocationIds: [...currentIds, locId] };
          }
      });
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append('name', profile.name);
      formData.append('title', profile.title);
      formData.append('location', profile.location);
      formData.append('experience', profile.experience);
      formData.append('bio', profile.bio);
      formData.append('location_ids', JSON.stringify(profile.selectedLocationIds));

      if (profile.photoFile) formData.append('photo', profile.photoFile);
      // [REMOVED] Tidak append coverFile lagi

      await axios.post("http://127.0.0.1:8000/api/teacher/profile", formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });

      toast.success("Profil & Lokasi berhasil diperbarui!");
      setIsEditing(false); 
      fetchProfileAndLocations(); 
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan profil.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateProduct = (index: number, field: string, value: any) => {
    const newProducts = [...profile.products];
    newProducts[index] = { ...newProducts[index], [field]: value };
    setProfile({ ...profile, products: newProducts });
  };

  const handleAddProduct = () => {
    const newProduct = {
      id: `temp_${Date.now()}`, 
      name: "Mapel Baru",
      // Init All Prices
      price_online_private: 0, price_online_group: 0,
      price_offline_private: 0, price_offline_group: 0,
      // Paket Privat
      price_online_4: 0, price_online_8: 0, price_online_12: 0,
      price_offline_4: 0, price_offline_8: 0, price_offline_12: 0,
      // Paket Grup
      price_online_group_4: 0, price_online_group_8: 0, price_online_group_12: 0,
      price_offline_group_4: 0, price_offline_group_8: 0, price_offline_group_12: 0,
      
      is_online: true,
      is_offline: true
    };
    setProfile({ ...profile, products: [...profile.products, newProduct] });
  };

  const handleDeleteProduct = (index: number) => {
    const newProducts = profile.products.filter((_, i) => i !== index);
    setProfile({ ...profile, products: newProducts });
  };

  const handleSaveSubjects = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      
      const subjectsPayload = profile.products.map(p => ({
          name: p.name,
          price_online_private: p.price_online_private,
          price_online_group: p.price_online_group,
          price_offline_private: p.price_offline_private,
          price_offline_group: p.price_offline_group,
          // Paket Privat
          price_online_4: p.price_online_4,
          price_online_8: p.price_online_8,
          price_online_12: p.price_online_12,
          price_offline_4: p.price_offline_4,
          price_offline_8: p.price_offline_8,
          price_offline_12: p.price_offline_12,
          // Paket Grup
          price_online_group_4: p.price_online_group_4,
          price_online_group_8: p.price_online_group_8,
          price_online_group_12: p.price_online_group_12,
          price_offline_group_4: p.price_offline_group_4,
          price_offline_group_8: p.price_offline_group_8,
          price_offline_group_12: p.price_offline_group_12,

          is_online: p.is_online,
          is_offline: p.is_offline
      }));
      
      await axios.post("http://127.0.0.1:8000/api/teacher/subjects", { subjects: subjectsPayload }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success("Mata pelajaran & Harga Paket tersimpan!");
      setIsProductModalOpen(false);
      fetchProfileAndLocations();
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan mapel.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSubject = (id: string) => {
    setOpenSubjectId(prev => prev === id ? null : id);
  };

  const formatRupiah = (num: number) => 
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);

  const getIconColorClass = (index: number) => {
      const colors = ['bg-blue-600', 'bg-purple-600', 'bg-emerald-500', 'bg-orange-500', 'bg-rose-500'];
      return colors[index % colors.length];
  };

  // URL Cover yang akan ditampilkan (Global atau Default Placeholder)
  const coverUrl = globalCover || "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80";

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;

  return (
    <TeacherLayout title="Profil Profesional">
      <div className="animate-in fade-in duration-700 pb-24 font-sans text-slate-800 relative bg-slate-50 min-h-screen">
        
        <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
        {/* [REMOVED] Input file cover dihapus */}

        {/* TOMBOL AKSI FLOAT */}
        <div className="fixed bottom-8 right-8 z-[50] flex flex-col gap-3">
             <button onClick={() => setIsProductModalOpen(true)} className="flex items-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-full font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all">
                 <Settings size={20} className="text-orange-400"/> Kelola Mapel
             </button>
             {isEditing ? (
                 <button onClick={handleSaveProfile} disabled={isSaving} className="flex items-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-full font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all">
                    {isSaving ? <Loader2 className="animate-spin size={20}"/> : <Save size={20}/>} Simpan Profil
                 </button>
             ) : (
                 <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-6 py-4 bg-white text-slate-900 border border-slate-200 rounded-full font-bold text-sm shadow-xl hover:scale-105 active:scale-95 transition-all">
                    <Edit2 size={20}/> Edit Profil
                 </button>
             )}
        </div>

        {/* 1. SECTION SAMPUL (ADMIN ONLY) */}
        <div className="w-full h-[400px] relative bg-slate-200 group overflow-hidden">
             {/* [FIXED] Menggunakan coverUrl dari Admin */}
             <img src={coverUrl} className="w-full h-full object-cover transition duration-1000 group-hover:scale-105" alt="Cover"/>
             <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-900/10 to-transparent"></div>
             
             {/* [REMOVED] Tombol Ganti Sampul Dihilangkan */}
        </div>

        {/* 2. SECTION KONTEN UTAMA */}
        <div className="w-full max-w-[1600px] mx-auto px-4 md:px-8 relative -mt-32 z-10 pb-20">
            <div className="flex flex-col xl:flex-row gap-8 items-start">
                
                {/* === KOLOM KIRI (PROFIL) === */}
                <div className="flex-1 w-full space-y-8 min-w-0">
                    
                    {/* CARD 1: IDENTITAS */}
                    <div className="bg-white rounded-[2.5rem] shadow-xl p-8 md:p-10 border border-slate-100 relative">
                        <div className="flex flex-col md:flex-row gap-8 items-end md:items-start -mt-24 md:-mt-28">
                            
                            {/* Foto Profil */}
                            <div className="relative shrink-0">
                                <div className="w-40 h-40 md:w-52 md:h-52 rounded-[2rem] p-2 bg-white shadow-2xl rotate-2 hover:rotate-0 transition duration-500">
                                    <img src={profile.photo} className="w-full h-full rounded-[1.6rem] object-cover bg-slate-100" alt="Profile" />
                                </div>
                                {isEditing && (
                                    <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-4 -right-2 p-3 bg-slate-900 text-white rounded-full shadow-xl hover:bg-indigo-600 transition border-4 border-white">
                                        <Camera size={18} />
                                    </button>
                                )}
                            </div>

                            {/* Info Text */}
                            <div className="flex-1 w-full pt-12 md:pt-20"> 
                                 {isEditing ? (
                                    <div className="space-y-4 max-w-xl">
                                        <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} className="text-4xl font-black text-slate-900 w-full border-b-2 border-slate-200 bg-transparent outline-none focus:border-indigo-600 transition" placeholder="Nama Lengkap"/>
                                        <input type="text" value={profile.title} onChange={(e) => setProfile({...profile, title: e.target.value})} className="text-xl text-indigo-500 font-bold w-full border-b border-slate-200 bg-transparent outline-none focus:border-indigo-600 transition" placeholder="Gelar / Mapel Utama"/>
                                    </div>
                                 ) : (
                                    <div>
                                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-3">{profile.name}</h1>
                                        <div className="flex items-center gap-3">
                                            <span className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wide shadow-md shadow-indigo-200">{profile.title || "Guru Baru"}</span>
                                        </div>
                                    </div>
                                 )}

                                 <div className="flex flex-wrap gap-4 mt-8">
                                     <div className="px-5 py-2.5 bg-slate-50 rounded-2xl text-slate-600 text-sm font-bold flex items-center gap-2 border border-slate-100">
                                         <MapPin size={18} className="text-slate-400"/> 
                                         {isEditing ? <input value={profile.location} onChange={(e) => setProfile({...profile, location: e.target.value})} className="bg-transparent border-b w-32 outline-none" placeholder="Kota"/> : (profile.location || "Lokasi belum diatur")}
                                     </div>
                                     <div className="px-5 py-2.5 bg-slate-50 rounded-2xl text-slate-600 text-sm font-bold flex items-center gap-2 border border-slate-100">
                                         <Clock size={18} className="text-slate-400"/> 
                                         {isEditing ? <input type="number" value={profile.experience} onChange={(e) => setProfile({...profile, experience: e.target.value})} className="bg-transparent border-b w-12 text-center outline-none"/> : (profile.experience || "0")} Tahun Pengalaman
                                     </div>
                                 </div>
                            </div>
                        </div>

                        <div className="mt-12 pt-8 border-t border-slate-100">
                            {/* TENTANG SAYA */}
                            <div className="mb-8">
                                <h3 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                                    <User size={24} className="text-indigo-600"/> Tentang Saya
                                </h3>
                                {isEditing ? (
                                    <textarea className="w-full p-6 bg-slate-50 rounded-[1.5rem] text-slate-800 outline-none border border-slate-200 resize-none h-32 focus:ring-2 focus:ring-indigo-100 transition text-base leading-relaxed" value={profile.bio} onChange={(e) => setProfile({...profile, bio: e.target.value})} placeholder="Ceritakan pengalaman dan metode mengajar Anda..."/>
                                ) : (
                                    <p className="text-slate-600 leading-loose text-base whitespace-pre-line text-justify">
                                        {profile.bio || "Belum ada deskripsi profil. Klik tombol edit untuk menambahkan."}
                                    </p>
                                )}
                            </div>

                            {/* MAPEL AKTIF */}
                            <div>
                                <h3 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                                    <BookOpen size={24} className="text-indigo-600"/> Mapel Aktif
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {profile.products.length > 0 ? (
                                        profile.products.map((prod, idx) => (
                                            <div key={idx} className="px-5 py-2 bg-gradient-to-br from-slate-50 to-white text-slate-700 rounded-2xl font-bold text-sm border border-slate-200 shadow-sm flex items-center gap-2">
                                                {prod.name}
                                                {prod.is_online && <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" title="Online Available"></span>}
                                                {prod.is_offline && <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" title="Offline Available"></span>}
                                            </div>
                                        ))
                                    ) : <p className="text-slate-400 italic text-sm">Belum ada mata pelajaran yang ditambahkan.</p>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CARD 2: LOKASI MENGAJAR */}
                    <div className="bg-white rounded-[2.5rem] shadow-xl p-8 md:p-10 border border-slate-100">
                         <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                                <Store size={24} className="text-indigo-600"/> Lokasi Mengajar
                            </h3>
                            {isEditing && <span className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full font-bold border border-indigo-100">Mode Edit: Pilih Lokasi</span>}
                         </div>

                         {availableLocations.length === 0 ? (
                            <div className="text-slate-400 italic text-sm text-center py-10 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">Belum ada data lokasi dari Admin.</div>
                         ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {availableLocations.map((loc) => {
                                    const isSelected = profile.selectedLocationIds.includes(loc.id);
                                    if (!isEditing && !isSelected) return null; 

                                    return (
                                        <div key={loc.id} onClick={() => toggleLocation(loc.id)} className={`flex items-start gap-5 p-5 rounded-[2rem] border-2 transition-all cursor-pointer group hover:shadow-lg ${isSelected ? 'bg-emerald-50/40 border-emerald-400' : 'bg-white border-slate-100 hover:border-slate-300'} ${!isEditing && !isSelected ? 'hidden' : ''}`}>
                                            <div className="w-20 h-20 bg-slate-200 rounded-2xl shrink-0 overflow-hidden relative shadow-md">
                                                {loc.image_url ? <img src={loc.image_url} className="w-full h-full object-cover" /> : <Store className="m-auto mt-6 text-slate-400"/>}
                                            </div>
                                            <div className="flex-1 min-w-0 py-1">
                                                <div className="flex justify-between items-start">
                                                    <h4 className="font-bold text-slate-800 text-base truncate">{loc.name}</h4>
                                                    <button onClick={(e) => {e.stopPropagation(); setPreviewLocation(loc);}} className="text-slate-400 hover:text-indigo-600 p-1.5 hover:bg-indigo-50 rounded-full transition"><Eye size={18}/></button>
                                                </div>
                                                <p className="text-sm text-slate-500 mt-1 font-medium">{loc.city}</p>
                                                
                                                <p className="text-xs text-slate-400 mt-1.5 leading-snug flex items-start gap-1 line-clamp-2">
                                                    <MapPin size={12} className="shrink-0 mt-0.5 text-slate-400"/> 
                                                    {loc.address || "Alamat lengkap tidak tersedia"}
                                                </p>

                                                {isSelected && <span className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm shadow-emerald-200"><Check size={12} strokeWidth={3}/> Lokasi Aktif</span>}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                         )}
                    </div>
                </div>

                {/* === KOLOM KANAN (SIDEBAR: ACCORDION KELAS) === */}
                <div className="w-full xl:w-[420px] shrink-0 space-y-6 xl:sticky xl:top-8 mt-4 xl:mt-0">
                     <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 flex flex-col h-full relative z-20">
                         <div className="mb-6 pb-6 border-b border-slate-50">
                            <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-2">
                                <Layers size={24} className="text-indigo-600"/> Kelas Tersedia
                            </h3>
                            <p className="text-sm text-slate-500 font-medium">Klik mapel untuk melihat harga.</p>
                         </div>
                         
                         <div className="space-y-4">
                            {profile.products.length > 0 ? (
                                profile.products.map((p, i) => {
                                    const isOpen = openSubjectId === p.id;
                                    const iconColor = getIconColorClass(i);

                                    return (
                                        <div key={i} className={`rounded-[2rem] border transition-all duration-300 overflow-hidden ${isOpen ? 'bg-white border-slate-200 shadow-xl' : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-md'}`}>
                                            
                                            <div 
                                                onClick={() => toggleSubject(p.id)}
                                                className="p-5 flex justify-between items-center cursor-pointer select-none"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-full ${iconColor} text-white flex items-center justify-center font-black text-lg shadow-md`}>
                                                        {p.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-extrabold text-lg text-slate-800 leading-tight">{p.name}</h4>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Detail Paket 👇</p>
                                                    </div>
                                                </div>
                                                <div className={`p-2 rounded-full transition-all ${isOpen ? 'bg-slate-100 text-slate-600 rotate-180' : 'bg-slate-50 text-slate-400'}`}>
                                                    <ChevronDown size={20}/>
                                                </div>
                                            </div>

                                            {isOpen && (
                                                <div className="px-5 pb-5 animate-in slide-in-from-top-4 fade-in duration-300">
                                                    <div className="pt-4 border-t border-slate-100 space-y-4">
                                                        
                                                        {p.is_online && (
                                                            <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 shadow-sm">
                                                                <div className="flex items-center gap-2 mb-4 text-blue-700 font-black text-[10px] uppercase tracking-widest">
                                                                    <Monitor size={14}/> Online (Zoom)
                                                                </div>
                                                                <div className="space-y-3">
                                                                    {/* PRIVAT */}
                                                                    <div className="flex justify-between text-xs font-medium text-slate-600"><span>Privat (1 Sesi)</span> <span>{formatRupiah(p.price_online_private)}</span></div>
                                                                    {p.price_online_4 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-blue-200"><span>Paket 4 Sesi</span> <span>{formatRupiah(p.price_online_4)}</span></div>}
                                                                    {p.price_online_8 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-blue-200"><span>Paket 8 Sesi</span> <span>{formatRupiah(p.price_online_8)}</span></div>}
                                                                    {p.price_online_12 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-blue-200"><span>Paket 12 Sesi</span> <span>{formatRupiah(p.price_online_12)}</span></div>}
                                                                    
                                                                    {/* GRUP */}
                                                                    <div className="flex justify-between text-xs font-medium text-slate-600 mt-2"><span>Grup (1 Sesi)</span> <span>{formatRupiah(p.price_online_group)}</span></div>
                                                                    {p.price_online_group_4 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-purple-200"><span>Paket Grup 4</span> <span>{formatRupiah(p.price_online_group_4)}</span></div>}
                                                                    {p.price_online_group_8 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-purple-200"><span>Paket Grup 8</span> <span>{formatRupiah(p.price_online_group_8)}</span></div>}
                                                                    {p.price_online_group_12 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-purple-200"><span>Paket Grup 12</span> <span>{formatRupiah(p.price_online_group_12)}</span></div>}
                                                                </div>
                                                            </div>
                                                        )}
                                                        
                                                        {p.is_offline && (
                                                            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 shadow-sm">
                                                                <div className="flex items-center gap-2 mb-4 text-emerald-700 font-black text-[10px] uppercase tracking-widest">
                                                                    <Users size={14}/> Offline (Tatap Muka)
                                                                </div>
                                                                <div className="space-y-3">
                                                                    {/* PRIVAT */}
                                                                    <div className="flex justify-between text-xs font-medium text-slate-600"><span>Privat (1 Sesi)</span> <span>{formatRupiah(p.price_offline_private)}</span></div>
                                                                    {p.price_offline_4 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-emerald-200"><span>Paket 4 Sesi</span> <span>{formatRupiah(p.price_offline_4)}</span></div>}
                                                                    {p.price_offline_8 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-emerald-200"><span>Paket 8 Sesi</span> <span>{formatRupiah(p.price_offline_8)}</span></div>}
                                                                    {p.price_offline_12 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-emerald-200"><span>Paket 12 Sesi</span> <span>{formatRupiah(p.price_offline_12)}</span></div>}
                                                                    
                                                                    {/* GRUP */}
                                                                    <div className="flex justify-between text-xs font-medium text-slate-600 mt-2"><span>Grup (1 Sesi)</span> <span>{formatRupiah(p.price_offline_group)}</span></div>
                                                                    {p.price_offline_group_4 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-orange-200"><span>Paket Grup 4</span> <span>{formatRupiah(p.price_offline_group_4)}</span></div>}
                                                                    {p.price_offline_group_8 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-orange-200"><span>Paket Grup 8</span> <span>{formatRupiah(p.price_offline_group_8)}</span></div>}
                                                                    {p.price_offline_group_12 > 0 && <div className="flex justify-between text-xs text-slate-500 pl-2 border-l-2 border-orange-200"><span>Paket Grup 12</span> <span>{formatRupiah(p.price_offline_group_12)}</span></div>}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="py-10 px-6 rounded-[2rem] bg-slate-50 border border-dashed border-slate-200 text-center flex flex-col items-center gap-3">
                                     <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-400"><Tag size={20}/></div>
                                     <p className="text-sm text-slate-500 font-medium leading-relaxed">Belum ada kelas yang tersedia.</p>
                                </div>
                            )}
                         </div>
                     </div>
                </div>
            </div>
        </div>

        {/* MODAL KELOLA MAPEL */}
        {isProductModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-6xl max-h-[90vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8 border-b flex justify-between items-center bg-slate-50">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Kelola Mata Pelajaran</h2>
                        <p className="text-sm text-slate-500 font-medium">Atur nama mapel, harga privat, grup, dan paket sesi.</p>
                    </div>
                    <button onClick={() => setIsProductModalOpen(false)} className="p-3 hover:bg-white rounded-full transition shadow-sm"><X/></button>
                </div>
                
                <div className="p-8 overflow-y-auto space-y-8 bg-slate-50/50">
                    {profile.products.map((prod, idx) => (
                        <div key={idx} className="p-6 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6 relative group hover:shadow-md transition">
                            <button onClick={() => handleDeleteProduct(idx)} className="absolute top-6 right-6 p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition"><Trash2 size={20}/></button>
                            
                            <div className="space-y-2 max-w-md">
                                <label className="text-xs font-black uppercase tracking-wider text-slate-400 ml-1">Nama Mata Pelajaran</label>
                                <input value={prod.name} onChange={(e) => handleUpdateProduct(idx, 'name', e.target.value)} className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-lg" placeholder="Contoh: Matematika Dasar" />
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                {/* ZONA ONLINE */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between bg-blue-50 px-4 py-3 rounded-xl border border-blue-100">
                                        <div className="flex items-center gap-2 font-black text-blue-700 text-sm"><Monitor size={16}/> PENGATURAN ONLINE</div>
                                        <input type="checkbox" checked={prod.is_online} onChange={(e) => handleUpdateProduct(idx, 'is_online', e.target.checked)} className="w-5 h-5 accent-blue-600 cursor-pointer" />
                                    </div>
                                    
                                    {prod.is_online && (
                                        <div className="space-y-6">
                                            {/* PRIVAT */}
                                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                                <div className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Kelas Privat</div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    <div><label className="text-[10px] font-bold">1 SESI</label><input type="number" min="0" value={prod.price_online_private} onChange={(e) => handleUpdateProduct(idx, 'price_online_private', e.target.value)} className="w-full p-2 rounded-lg border bg-slate-50 text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-blue-500">PKT 4</label><input type="number" min="0" value={prod.price_online_4} onChange={(e) => handleUpdateProduct(idx, 'price_online_4', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-blue-500">PKT 8</label><input type="number" min="0" value={prod.price_online_8} onChange={(e) => handleUpdateProduct(idx, 'price_online_8', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-blue-500">PKT 12</label><input type="number" min="0" value={prod.price_online_12} onChange={(e) => handleUpdateProduct(idx, 'price_online_12', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                </div>
                                            </div>

                                            {/* GRUP */}
                                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                                <div className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Kelas Grup</div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    <div><label className="text-[10px] font-bold">1 SESI</label><input type="number" min="0" value={prod.price_online_group} onChange={(e) => handleUpdateProduct(idx, 'price_online_group', e.target.value)} className="w-full p-2 rounded-lg border bg-slate-50 text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-purple-500">PKT 4</label><input type="number" min="0" value={prod.price_online_group_4} onChange={(e) => handleUpdateProduct(idx, 'price_online_group_4', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-purple-500">PKT 8</label><input type="number" min="0" value={prod.price_online_group_8} onChange={(e) => handleUpdateProduct(idx, 'price_online_group_8', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-purple-500">PKT 12</label><input type="number" min="0" value={prod.price_online_group_12} onChange={(e) => handleUpdateProduct(idx, 'price_online_group_12', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* ZONA OFFLINE */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between bg-emerald-50 px-4 py-3 rounded-xl border border-emerald-100">
                                        <div className="flex items-center gap-2 font-black text-emerald-700 text-sm"><Store size={16}/> PENGATURAN OFFLINE</div>
                                        <input type="checkbox" checked={prod.is_offline} onChange={(e) => handleUpdateProduct(idx, 'is_offline', e.target.checked)} className="w-5 h-5 accent-emerald-600 cursor-pointer" />
                                    </div>

                                    {prod.is_offline && (
                                        <div className="space-y-6">
                                            {/* PRIVAT */}
                                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                                <div className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Kelas Privat</div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    <div><label className="text-[10px] font-bold">1 SESI</label><input type="number" min="0" value={prod.price_offline_private} onChange={(e) => handleUpdateProduct(idx, 'price_offline_private', e.target.value)} className="w-full p-2 rounded-lg border bg-slate-50 text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-emerald-500">PKT 4</label><input type="number" min="0" value={prod.price_offline_4} onChange={(e) => handleUpdateProduct(idx, 'price_offline_4', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-emerald-500">PKT 8</label><input type="number" min="0" value={prod.price_offline_8} onChange={(e) => handleUpdateProduct(idx, 'price_offline_8', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-emerald-500">PKT 12</label><input type="number" min="0" value={prod.price_offline_12} onChange={(e) => handleUpdateProduct(idx, 'price_offline_12', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                </div>
                                            </div>

                                            {/* GRUP */}
                                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                                <div className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Kelas Grup</div>
                                                <div className="grid grid-cols-4 gap-2">
                                                    <div><label className="text-[10px] font-bold">1 SESI</label><input type="number" min="0" value={prod.price_offline_group} onChange={(e) => handleUpdateProduct(idx, 'price_offline_group', e.target.value)} className="w-full p-2 rounded-lg border bg-slate-50 text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-orange-500">PKT 4</label><input type="number" min="0" value={prod.price_offline_group_4} onChange={(e) => handleUpdateProduct(idx, 'price_offline_group_4', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-orange-500">PKT 8</label><input type="number" min="0" value={prod.price_offline_group_8} onChange={(e) => handleUpdateProduct(idx, 'price_offline_group_8', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                    <div><label className="text-[10px] font-bold text-orange-500">PKT 12</label><input type="number" min="0" value={prod.price_offline_group_12} onChange={(e) => handleUpdateProduct(idx, 'price_offline_group_12', e.target.value)} className="w-full p-2 rounded-lg border text-xs font-bold" /></div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    <button onClick={handleAddProduct} className="w-full py-5 border-2 border-dashed border-slate-300 rounded-[2.5rem] text-slate-500 font-bold flex items-center justify-center gap-2 hover:bg-white hover:border-indigo-400 hover:text-indigo-600 transition shadow-sm hover:shadow-md">
                        <Plus size={20}/> Tambah Mata Pelajaran Baru
                    </button>
                </div>

                <div className="p-8 border-t flex justify-end gap-3 bg-white">
                    <button onClick={() => setIsProductModalOpen(false)} className="px-6 py-3 font-bold text-slate-600 hover:bg-slate-50 rounded-xl transition">Batal</button>
                    <button onClick={handleSaveSubjects} disabled={isSaving} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition flex items-center gap-2">
                        {isSaving ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>} Simpan Semua Perubahan
                    </button>
                </div>
            </div>
          </div>
        )}

        {/* MODAL PREVIEW LOKASI */}
        {previewLocation && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl relative animate-in fade-in zoom-in duration-200">
                  <button onClick={() => setPreviewLocation(null)} className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition"><X/></button>
                  <div className="w-full h-48 bg-slate-100 rounded-[2rem] overflow-hidden mb-6 shadow-inner">
                      {previewLocation.image_url ? <img src={previewLocation.image_url} className="w-full h-full object-cover" /> : <Store className="m-auto mt-16 text-slate-300" size={48}/>}
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-1">{previewLocation.name}</h3>
                  <p className="text-indigo-600 font-bold mb-1">{previewLocation.city}</p>
                  
                  <p className="text-slate-500 text-sm mb-4 flex items-center gap-2">
                      <MapPin size={16} className="text-slate-400"/> {previewLocation.address || "Alamat lengkap tidak tersedia."}
                  </p>

                  <p className="text-slate-500 text-sm leading-relaxed mb-6">{previewLocation.description || "Lokasi ini tersedia untuk sesi mengajar tatap muka (offline)."}</p>
                  <button onClick={() => setPreviewLocation(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold">Tutup Preview</button>
              </div>
          </div>
        )}

      </div>
    </TeacherLayout>
  );
}