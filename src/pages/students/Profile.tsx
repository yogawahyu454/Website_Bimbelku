import { useState, useEffect } from "react";
import StudentLayout from "../../components/StudentLayout";
import axios from "axios";
import { toast } from "sonner";
import { 
  User, Mail, Lock, Save, Loader2, Camera, ShieldCheck 
} from "lucide-react";

export default function Profile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    avatar: null
  });
  
  // State untuk Form Ganti Password
  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // FETCH USER DATA
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://127.0.0.1:8000/api/user", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUser(response.data);
      } catch (error) {
        console.error("Gagal load profile:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  // HANDLE UPDATE PROFIL
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const token = localStorage.getItem("token");
      
      // Kirim Data ke Backend (Pastikan route ini ada di api.php)
      await axios.put("http://127.0.0.1:8000/api/user", {
        name: user.name,
        // Kirim password jika field diisi
        ...(passwords.new_password && { 
            current_password: passwords.current_password,
            password: passwords.new_password,
            password_confirmation: passwords.confirm_password
        })
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Profil berhasil diperbarui!");
      
      // Reset field password
      setPasswords({ current_password: "", new_password: "", confirm_password: "" });

    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Gagal memperbarui profil.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return (
    <StudentLayout title="Profil Saya">
        <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-blue-600" size={40}/>
        </div>
    </StudentLayout>
  );

  return (
    <StudentLayout title="Profil Saya">
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        
        {/* --- 1. HEADER PROFIL --- */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
           {/* Background Decoration */}
           <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-10"></div>
           
           {/* Avatar */}
           <div className="relative group">
              <div className="w-28 h-28 rounded-full bg-blue-100 border-4 border-white shadow-xl flex items-center justify-center text-blue-600 text-4xl font-bold relative z-10">
                  {user.name.charAt(0).toUpperCase()}
              </div>
              <button className="absolute bottom-1 right-1 p-2 bg-slate-900 text-white rounded-full hover:bg-slate-700 transition shadow-lg z-20">
                  <Camera size={16}/>
              </button>
           </div>

           <div className="relative z-10 flex-1">
              <h2 className="text-2xl font-black text-slate-900">{user.name}</h2>
              <p className="text-slate-500 font-medium mb-4">{user.email}</p>
              
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-100">
                  <ShieldCheck size={14}/> Akun Murid Aktif
              </div>
           </div>
        </div>

        {/* --- 2. FORM EDIT --- */}
        <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Kolom Kiri: Info Dasar */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                        <User size={20}/>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Informasi Pribadi</h3>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Nama Lengkap</label>
                        <input 
                            type="text" 
                            value={user.name}
                            onChange={(e) => setUser({...user, name: e.target.value})}
                            className="w-full p-4 bg-slate-50 rounded-xl font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 border border-transparent focus:border-indigo-200 transition"
                        />
                    </div>
                    
                    <div className="space-y-2 opacity-60 cursor-not-allowed">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Email (Tidak bisa diubah)</label>
                        <div className="relative">
                            <input 
                                type="email" 
                                value={user.email}
                                disabled
                                className="w-full p-4 pl-12 bg-slate-100 rounded-xl font-medium text-slate-500 border border-slate-200 cursor-not-allowed"
                            />
                            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"/>
                        </div>
                    </div>
                </div>
            </div>

            {/* Kolom Kanan: Keamanan */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                        <Lock size={20}/>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">Ganti Password</h3>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Password Lama</label>
                        <input 
                            type="password" 
                            placeholder="••••••••"
                            value={passwords.current_password}
                            onChange={(e) => setPasswords({...passwords, current_password: e.target.value})}
                            className="w-full p-4 bg-slate-50 rounded-xl font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-rose-100 border border-transparent focus:border-rose-200 transition"
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Password Baru</label>
                            <input 
                                type="password" 
                                placeholder="••••••••"
                                value={passwords.new_password}
                                onChange={(e) => setPasswords({...passwords, new_password: e.target.value})}
                                className="w-full p-4 bg-slate-50 rounded-xl font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-rose-100 border border-transparent focus:border-rose-200 transition"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Konfirmasi</label>
                            <input 
                                type="password" 
                                placeholder="••••••••"
                                value={passwords.confirm_password}
                                onChange={(e) => setPasswords({...passwords, confirm_password: e.target.value})}
                                className="w-full p-4 bg-slate-50 rounded-xl font-bold text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-rose-100 border border-transparent focus:border-rose-200 transition"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tombol Simpan (Full Width) */}
            <div className="md:col-span-2 flex justify-end">
                <button 
                    type="submit" 
                    disabled={isSaving}
                    className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isSaving ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>}
                    Simpan Perubahan
                </button>
            </div>

        </form>

      </div>
    </StudentLayout>
  );
}