import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Plus, MapPin, Edit3, Trash2, X, Search,
  Save, Loader2, Image as ImageIcon, Building, Map, ExternalLink
} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout'; 

export default function AdminLocations() {
  const [locations, setLocations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    city: '',
    address: '',
    maps_link: '',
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

  const filteredLocations = locations.filter(loc => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    loc.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        maps_link: loc.maps_link || '',
        image: loc.image_url || '',
        imageFile: null
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '', city: '', address: '', maps_link: '', image: '', imageFile: null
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
      data.append('maps_link', formData.maps_link);
      if (formData.imageFile) data.append('image', formData.imageFile);

      let url = "http://127.0.0.1:8000/api/admin/locations";
      if (editingId) url = `${url}/${editingId}`;

      await axios.post(url, data, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      toast.success(editingId ? "Lokasi diperbarui!" : "Lokasi ditambahkan!");
      setIsModalOpen(false);
      fetchLocations();
    } catch (error) {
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
      {/* Container h-screen dengan padding minimal agar area konten maksimal */}
      <div className="p-4 md:p-6 font-sans text-slate-800 flex flex-col h-[calc(100vh-1rem)] overflow-hidden">
        
        {/* Header & Search Bar (Shrink-0 agar tidak terkompres) */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4 shrink-0">
            <div>
                <h1 className="text-2xl font-black text-slate-900 leading-tight">Daftar Lokasi / Cabang</h1>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Kelola tempat belajar offline</p>
            </div>
            
            <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="Cari nama atau kota..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-500 transition-all shadow-sm"
                    />
                </div>
                <button onClick={() => openModal()} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all">
                    <Plus size={18} /> Tambah
                </button>
            </div>
        </div>

        {/* Scrollable List Area - Dioptimalkan untuk memuat 2 baris */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
            {isLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-500" size={40}/></div>
            ) : filteredLocations.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 text-slate-300 font-bold">
                    Lokasi tidak ditemukan
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredLocations.map((loc) => (
                        <div key={loc.id} className="bg-white rounded-[2rem] p-4 shadow-sm border border-slate-100 group hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                            {/* Gambar Lokasi - Tinggi dikurangi sedikit agar baris ke-2 terlihat */}
                            <div className="h-36 w-full bg-slate-50 rounded-[1.5rem] overflow-hidden relative mb-4 shrink-0">
                                {loc.image_url ? (
                                    <img src={loc.image_url} alt={loc.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-slate-200"><ImageIcon size={32}/></div>
                                )}
                                <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <button onClick={() => openModal(loc)} className="p-2 bg-white/90 backdrop-blur text-slate-700 rounded-lg hover:bg-indigo-600 hover:text-white shadow-md"><Edit3 size={14}/></button>
                                    <button onClick={() => handleDelete(loc.id)} className="p-2 bg-white/90 backdrop-blur text-rose-500 rounded-lg hover:bg-rose-600 hover:text-white shadow-md"><Trash2 size={14}/></button>
                                </div>
                            </div>

                            {/* Detail Informasi */}
                            <div className="flex-1 flex flex-col">
                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[9px] font-black uppercase tracking-widest rounded-md w-fit mb-2">
                                    {loc.city}
                                </span>
                                <h3 className="font-black text-base text-slate-900 mb-1 leading-tight group-hover:text-indigo-600 transition-colors truncate">
                                    {loc.name}
                                </h3>
                                <p className="text-[11px] text-slate-400 font-medium line-clamp-2 mb-4">
                                    {loc.address}
                                </p>
                                
                                {loc.maps_link ? (
                                    <a href={loc.maps_link} target="_blank" rel="noreferrer" className="mt-auto flex items-center justify-between w-full p-3 bg-slate-50 rounded-xl text-[10px] font-black text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100 uppercase tracking-widest">
                                        <div className="flex items-center gap-1.5"><Map size={12}/> Lihat Peta</div>
                                        <ExternalLink size={10}/>
                                    </a>
                                ) : (
                                    <div className="mt-auto w-full p-3 bg-slate-50 rounded-xl text-[10px] font-bold text-slate-300 italic text-center uppercase tracking-widest">
                                        Belum Ada Peta
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Modal Form Tetap Sama */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
                <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 flex flex-col max-h-[90vh]">
                    <div className="flex justify-between items-center mb-6 shrink-0">
                        <h2 className="text-xl font-black text-slate-900">{editingId ? "Edit Lokasi" : "Tambah Lokasi"}</h2>
                        <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 rounded-full hover:bg-rose-50 hover:text-rose-500 transition-all"><X size={20}/></button>
                    </div>
                    <div className="overflow-y-auto custom-scrollbar pr-2">
                        <form onSubmit={handleSave} className="space-y-4 pb-2">
                             <div onClick={() => fileInputRef.current?.click()} className="w-full h-40 rounded-[1.5rem] border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:bg-indigo-50 transition-all overflow-hidden relative">
                                {formData.image ? <img src={formData.image} alt="Preview" className="w-full h-full object-cover"/> : (
                                    <div className="text-center"><ImageIcon size={32} className="mx-auto text-slate-300 mb-1"/><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Foto</p></div>
                                )}
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                            </div>
                            <div className="space-y-3">
                                <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm outline-none focus:border-indigo-400 transition-all" placeholder="Nama Cabang" required />
                                <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm outline-none focus:border-indigo-400 transition-all" placeholder="Kota" required />
                                <input type="url" name="maps_link" value={formData.maps_link} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl font-medium text-xs outline-none focus:border-indigo-400 transition-all" placeholder="Link Google Maps" />
                                <textarea name="address" value={formData.address} onChange={handleInputChange} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl font-medium text-xs outline-none focus:border-indigo-400 transition-all resize-none h-20" placeholder="Alamat Lengkap" required />
                            </div>
                            <button type="submit" disabled={isSaving} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-base shadow-xl hover:bg-indigo-700 transition active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3">
                                {isSaving ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>} {editingId ? "Update" : "Simpan"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        )}

        <style>{`
            .custom-scrollbar::-webkit-scrollbar { width: 6px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 20px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        `}</style>
      </div>
    </AdminLayout>
  );
}