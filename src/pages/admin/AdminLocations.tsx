import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Plus, MapPin, Edit3, Trash2, X, 
  Save, Loader2, Image as ImageIcon, Building, Map, ExternalLink
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout'; 

export default function AdminLocations() {
  const [locations, setLocations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    city: '',
    address: '',
    maps_link: '',   // Field Baru: Link Maps
    image: '',       
    imageFile: null as File | null
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://127.0.0.1:8000/api/admin/locations", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLocations(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat data lokasi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
           ...prev,
           image: reader.result as string,
           imageFile: file
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const openModal = (loc?: any) => {
    if (loc) {
      setEditingId(loc.id);
      setFormData({
        name: loc.name,
        city: loc.city,
        address: loc.address,
        maps_link: loc.maps_link || '', // Load Link Maps jika ada
        image: loc.image_url || '',
        imageFile: null
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        city: '',
        address: '',
        maps_link: '',
        image: '',
        imageFile: null
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const token = localStorage.getItem("token");
      const data = new FormData();
      data.append('name', formData.name);
      data.append('city', formData.city);
      data.append('address', formData.address);
      data.append('maps_link', formData.maps_link); // Kirim Link Maps

      if (formData.imageFile) {
        data.append('image', formData.imageFile);
      }

      let url = "http://127.0.0.1:8000/api/admin/locations";
      if (editingId) url = `${url}/${editingId}`;

      await axios.post(url, data, {
        headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
        }
      });

      toast.success(editingId ? "Lokasi diperbarui!" : "Lokasi ditambahkan!");
      setIsModalOpen(false);
      fetchLocations();

    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan data.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Hapus lokasi ini?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://127.0.0.1:8000/api/admin/locations/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Lokasi dihapus.");
      fetchLocations();
    } catch (error) {
      toast.error("Gagal hapus lokasi.");
    }
  };

  return (
    <AdminLayout title="Manajemen Lokasi Cabang">
      <div className="p-6 font-sans text-slate-800">
        
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <div>
                <h1 className="text-2xl font-black text-slate-900">Daftar Lokasi / Cabang</h1>
                <p className="text-slate-500 text-sm">Kelola tempat belajar offline dan peta lokasi.</p>
            </div>
            <button onClick={() => openModal()} className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-600 transition active:scale-95">
                <Plus size={18} /> Tambah Lokasi
            </button>
        </div>

        {/* LIST LOKASI */}
        {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-300" size={40}/></div>
        ) : locations.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                <Building size={48} className="mx-auto text-slate-300 mb-4"/>
                <h3 className="font-bold text-slate-800">Belum Ada Lokasi</h3>
                <button onClick={() => openModal()} className="text-indigo-600 font-bold text-sm hover:underline">Tambah Sekarang</button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {locations.map((loc) => (
                    <div key={loc.id} className="bg-white rounded-[2rem] p-4 shadow-sm border border-slate-100 group hover:shadow-xl transition-all duration-300">
                        {/* Foto */}
                        <div className="h-40 w-full bg-slate-100 rounded-[1.5rem] overflow-hidden relative mb-4">
                            {loc.image_url ? (
                                <img src={loc.image_url} alt={loc.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                            ) : (
                                <div className="flex items-center justify-center h-full text-slate-300"><ImageIcon size={32}/></div>
                            )}
                            <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => openModal(loc)} className="p-2 bg-white/90 backdrop-blur text-slate-700 rounded-full hover:bg-indigo-50 hover:text-indigo-600 shadow-sm transition"><Edit3 size={16}/></button>
                                <button onClick={() => handleDelete(loc.id)} className="p-2 bg-white/90 backdrop-blur text-rose-500 rounded-full hover:bg-rose-50 shadow-sm transition"><Trash2 size={16}/></button>
                            </div>
                        </div>

                        {/* Info */}
                        <div className="px-2 pb-2">
                            <h3 className="font-black text-lg text-slate-900 mb-1 truncate">{loc.name}</h3>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 w-fit px-2 py-1 rounded-lg mb-3">
                                <MapPin size={12}/> {loc.city}
                            </div>
                            <p className="text-sm text-slate-500 line-clamp-2 h-10 leading-relaxed mb-3">
                                {loc.address}
                            </p>
                            
                            {/* Tombol Lihat Maps */}
                            {loc.maps_link ? (
                                <a href={loc.maps_link} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-emerald-600 transition-colors border-t border-slate-50 pt-3">
                                    <Map size={14}/> Lihat Google Maps <ExternalLink size={10}/>
                                </a>
                            ) : (
                                <span className="flex items-center gap-2 text-xs font-bold text-slate-300 border-t border-slate-50 pt-3 cursor-not-allowed">
                                    <Map size={14}/> Tidak ada Maps
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* MODAL FORM */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 relative overflow-hidden flex flex-col max-h-[90vh]">
                    
                    <div className="flex justify-between items-center mb-6 shrink-0">
                        <h2 className="text-xl font-black text-slate-900">
                            {editingId ? "Edit Lokasi" : "Tambah Lokasi Baru"}
                        </h2>
                        <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 rounded-full hover:bg-slate-100"><X size={20}/></button>
                    </div>

                    <div className="overflow-y-auto custom-scrollbar pr-2 -mr-2">
                        <form onSubmit={handleSave} className="space-y-5 pb-2">
                            {/* Upload Foto */}
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-40 rounded-[1.5rem] border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 hover:border-indigo-400 transition group overflow-hidden relative"
                            >
                                {formData.image ? (
                                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover"/>
                                ) : (
                                    <>
                                        <ImageIcon size={32} className="text-slate-300 group-hover:text-indigo-400 mb-2 transition"/>
                                        <p className="text-xs font-bold text-slate-400">Upload Foto Gedung</p>
                                    </>
                                )}
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Nama Tempat</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-indigo-400 transition" placeholder="Contoh: Bimbelku Cabang Tebet" required />
                                </div>
                                
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Kota</label>
                                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-indigo-400 transition" placeholder="Contoh: Jakarta Selatan" required />
                                </div>

                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-1 block">Alamat Lengkap</label>
                                    <textarea name="address" value={formData.address} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-600 outline-none focus:border-indigo-400 transition resize-none h-20 text-sm" placeholder="Jalan, Nomor Ruko..." required />
                                </div>

                                {/* INPUT BARU: GOOGLE MAPS */}
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-1 block flex items-center gap-1">
                                        <Map size={12}/> Link Google Maps
                                    </label>
                                    <input 
                                        type="url" 
                                        name="maps_link" 
                                        value={formData.maps_link} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 bg-indigo-50 border border-indigo-100 rounded-xl font-medium text-indigo-600 outline-none focus:border-indigo-400 transition placeholder:text-indigo-300" 
                                        placeholder="https://maps.app.goo.gl/..." 
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1 ml-1">
                                        Tips: Buka Google Maps, pilih lokasi, klik "Share", lalu "Copy Link".
                                    </p>
                                </div>
                            </div>

                            <button type="submit" disabled={isSaving} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-600 transition active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin"/> : <Save size={18}/>}
                                {editingId ? "Simpan Perubahan" : "Simpan Lokasi"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        )}

      </div>
    </AdminLayout>
  );
}