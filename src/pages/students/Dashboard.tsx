import { useState, useEffect } from "react";
import StudentLayout from "../../components/StudentLayout";
import { Link } from "react-router-dom";
import axios from "axios";
import { 
  ArrowRight, Loader2, 
  Lightbulb, Sparkles, 
  Calendar, Brain, Coffee, Clock, MapPin, Video
} from "lucide-react";

export default function Dashboard() {
  const [user, setUser] = useState({ name: "Siswa" });
  const [classes, setClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        // 1. Ambil Data User
        const resUser = await axios.get("http://127.0.0.1:8000/api/user", { headers });
        setUser(resUser.data);

        // 2. Ambil Data Kelas
        const resClasses = await axios.get("http://127.0.0.1:8000/api/student/classes", { headers });
        setClasses(resClasses.data);

      } catch (error) {
        console.error("Error dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const tips = [
    {
        title: "Teknik Podomoro",
        desc: "Fokus 25 menit, istirahat 5 menit. Jaga konsentrasimu tetap tajam.",
        icon: <Clock size={20} className="text-orange-600"/>,
        bg: "bg-orange-50",
        border: "border-orange-100"
    },
    {
        title: "Tidur yang Cukup",
        desc: "Memori jangka panjang dibentuk saat tidur. Jangan biasakan begadang!",
        icon: <Coffee size={20} className="text-indigo-600"/>,
        bg: "bg-indigo-50",
        border: "border-indigo-100"
    },
    {
        title: "Catat Poin Penting",
        desc: "Menulis rangkuman dengan tangan terbukti meningkatkan daya ingat.",
        icon: <Brain size={20} className="text-emerald-600"/>,
        bg: "bg-emerald-50",
        border: "border-emerald-100"
    }
  ];

  // Helper Date
  const getTodayDate = () => new Date().getDate();
  const getCurrentMonth = () => new Date().toLocaleString('default', { month: 'short' });

  if (isLoading) return (
    <StudentLayout title="Dashboard">
        <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-blue-600" size={40}/>
            <p className="text-slate-400 font-medium">Memuat ruang belajarmu...</p>
        </div>
    </StudentLayout>
  );

  return (
    <StudentLayout title="Dashboard Siswa">
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
        
        {/* === 1. HERO BANNER === */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden">
           <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-blue-600 rounded-full blur-3xl opacity-20"></div>
           <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-20"></div>
           
           <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="max-w-xl">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 backdrop-blur-md text-xs font-bold uppercase tracking-wider mb-4">
                    <Sparkles size={14} className="text-yellow-400 fill-yellow-400"/> Student Area
                 </div>
                 <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight leading-tight">
                    Halo, {user.name.split(" ")[0]}! 👋
                 </h2>
                 <p className="text-slate-300 text-lg leading-relaxed">
                   Selamat datang kembali! Kamu memiliki <strong className="text-white">{classes.length} Kelas Aktif</strong>.
                 </p>
              </div>

              <Link to="/tutors" className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold text-sm shadow-xl hover:bg-blue-50 transition-all hover:scale-105 flex items-center gap-2">
                 Cari Kelas Baru <ArrowRight size={18}/>
              </Link>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* === 2. DAFTAR KELAS (INFO SAJA) === */}
            <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <Calendar className="text-blue-600" /> Jadwal Kelas Saya
                    </h3>
                </div>

                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-4 min-h-[300px] flex flex-col gap-3">
                    {classes.length > 0 ? (
                        classes.map((cls, idx) => (
                            <div key={idx} className="flex flex-col sm:flex-row items-center gap-5 p-5 rounded-3xl bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-300">
                                
                                {/* Tanggal / Hari */}
                                <div className={`w-full sm:w-24 h-24 rounded-2xl flex flex-col items-center justify-center text-center shrink-0 ${cls.method === 'online' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                    {cls.day ? (
                                      <>
                                        <span className="text-xs font-bold uppercase tracking-wider mb-1">{cls.day}</span>
                                        <Clock size={24} className="mt-1"/>
                                      </>
                                    ) : (
                                      <>
                                        <span className="text-[10px] font-bold uppercase tracking-wider">{getCurrentMonth()}</span>
                                        <span className="text-3xl font-black">{getTodayDate()}</span>
                                      </>
                                    )}
                                </div>
                                
                                {/* Info Detail */}
                                <div className="flex-1 text-center sm:text-left w-full">
                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                                        <span className="bg-slate-100 px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-600 border border-slate-200 uppercase tracking-wide">
                                            {cls.subject || "Umum"}
                                        </span>
                                        
                                        {cls.method === 'online' ? (
                                            <span className="bg-blue-100 px-2.5 py-1 rounded-lg text-[10px] font-bold text-blue-700 border border-blue-200 flex items-center gap-1 uppercase tracking-wide">
                                                <Video size={10}/> Online Zoom
                                            </span>
                                        ) : (
                                            <span className="bg-emerald-100 px-2.5 py-1 rounded-lg text-[10px] font-bold text-emerald-700 border border-emerald-200 flex items-center gap-1 uppercase tracking-wide">
                                                <MapPin size={10}/> Offline
                                            </span>
                                        )}
                                    </div>

                                    <h4 className="font-bold text-slate-900 text-xl line-clamp-1">{cls.title}</h4>
                                    
                                    <div className="mt-2 text-slate-500 font-medium text-sm flex items-center justify-center sm:justify-start gap-2">
                                        <Clock size={16} className="text-slate-400"/>
                                        <span>
                                            {cls.time ? `Jam Mulai: ${cls.time} WIB` : 'Waktu belum ditentukan'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full py-16 text-center text-slate-400">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                <Calendar size={32} className="opacity-30"/>
                            </div>
                            <p className="font-medium text-slate-600">Belum ada kelas aktif.</p>
                            <Link to="/tutors" className="mt-4 px-6 py-2 bg-white border border-slate-300 rounded-full text-sm font-bold hover:bg-slate-50 transition">
                                Cari Guru
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* === 3. TIPS BELAJAR === */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Lightbulb className="text-yellow-500" /> Tips Belajar
                </h3>

                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-5 space-y-4">
                    {tips.map((tip, idx) => (
                        <div key={idx} className={`p-4 rounded-2xl border ${tip.border} ${tip.bg} flex gap-4 items-start group hover:scale-[1.02] transition-transform duration-300`}>
                            <div className="shrink-0 mt-1 bg-white p-2 rounded-xl shadow-sm">
                                {tip.icon}
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 text-sm mb-1">{tip.title}</h4>
                                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                    {tip.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
      </div>
    </StudentLayout>
  );
}