import { useState, useEffect } from "react";
import TeacherLayout from "../../components/TeacherLayout";
import { 
  Users, BookOpen, Clock, Calendar, Video, 
  TrendingUp, ArrowRight, MoreHorizontal 
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { Link } from "react-router-dom";

// Helper Format Rupiah
const formatRupiah = (num: number) => 
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);

export default function TeacherDashboard() {
  const [user, setUser] = useState<any>({ name: "Guru" });
  const [stats, setStats] = useState({ students: 0, activeClasses: 0, revenue: 0 });
  const [recentClasses, setRecentClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Ambil Profil (Nama)
      const resProfile = await axios.get("http://127.0.0.1:8000/api/teacher/profile", { headers });
      setUser(resProfile.data.user);

      // 2. Ambil Data Gaji (Untuk Statistik Revenue)
      const resSalary = await axios.get("http://127.0.0.1:8000/api/teacher/salary", { headers });
      
      // 3. Ambil Data Kelas (Untuk List Kelas & Hitung Total)
      const resClasses = await axios.get("http://127.0.0.1:8000/api/teacher/classes", { headers });
      const classesData = resClasses.data; // Asumsi response array kelas

      // Hitung Statistik Manual dari Data yang ada
      const totalStudents = classesData.reduce((acc: number, curr: any) => acc + (curr.students_count || 0), 0);
      
      setStats({
        students: totalStudents,
        activeClasses: classesData.length,
        revenue: resSalary.data.pending_amount || 0 // Gaji Minggu Ini
      });

      // Ambil 3 kelas terakhir untuk ditampilkan
      setRecentClasses(classesData.slice(0, 3));

    } catch (error) {
      console.error("Gagal load dashboard:", error);
      toast.error("Gagal memuat data dashboard.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TeacherLayout title="Dashboard Guru">
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
        
        {/* === HEADER WELCOME === */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-10 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden">
           {/* Background Pattern */}
           <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-30"></div>
           <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-30"></div>
           
           <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                 <div className="flex items-center gap-2 mb-2 opacity-80">
                    <span className="flex h-2 w-2 rounded-full bg-green-400 animate-ping"></span>
                    <p className="text-xs font-bold uppercase tracking-widest">Panel Pengajar</p>
                 </div>
                 <h2 className="text-3xl md:text-4xl font-black mb-2 tracking-tight">
                    Halo, {isLoading ? "..." : user.name.split(" ")[0]}! 👋
                 </h2>
                 <p className="text-slate-400 max-w-lg text-lg">
                   Anda memiliki <strong className="text-white">{stats.activeClasses} Kelas Aktif</strong> saat ini. Terus semangat berbagi ilmu!
                 </p>
              </div>

              {/* Quick Action Button */}
              <Link to="/guru/kelas" className="px-6 py-3 bg-white text-slate-900 rounded-xl font-bold text-sm shadow-lg hover:bg-indigo-50 transition-colors flex items-center gap-2">
                 <BookOpen size={18}/> Kelola Kelas
              </Link>
           </div>
        </div>

        {/* === STATISTIK RINGKAS === */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <StatCard 
             icon={Users} 
             label="Total Siswa" 
             value={`${stats.students} Siswa`} 
             color="bg-orange-500" 
             sub="Di seluruh kelas Anda"
           />
           <StatCard 
             icon={BookOpen} 
             label="Kelas Dibuka" 
             value={`${stats.activeClasses} Kelas`} 
             color="bg-indigo-500" 
             sub="Status Aktif"
           />
           <StatCard 
             icon={TrendingUp} 
             label="Estimasi Pendapatan" 
             value={formatRupiah(stats.revenue)} 
             color="bg-emerald-500" 
             sub="Minggu Ini (Pending)"
           />
        </div>

        {/* === LIST KELAS TERBARU (PENGGANTI JADWAL STATIS) === */}
        <div>
           <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Calendar className="text-indigo-600" /> Kelas Terbaru Anda
              </h3>
              <Link to="/guru/kelas" className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                 Lihat Semua <ArrowRight size={16}/>
              </Link>
           </div>
           
           <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
              {isLoading ? (
                  <div className="p-8 text-center text-slate-400">Memuat data kelas...</div>
              ) : recentClasses.length > 0 ? (
                  recentClasses.map((item: any, index: number) => (
                    <div key={item.id} className="p-6 border-b border-slate-100 last:border-0 flex flex-col md:flex-row items-center justify-between hover:bg-slate-50/80 transition-colors group">
                        <div className="flex items-center gap-5 w-full md:w-auto">
                            {/* Icon Tanggal (Created At) */}
                            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex flex-col items-center justify-center text-slate-600 font-bold border border-slate-200 group-hover:border-indigo-200 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                <span className="text-[10px] uppercase">SISWA</span>
                                <span className="text-xl">{item.students_count || 0}</span>
                            </div>
                            
                            {/* Detail Kelas */}
                            <div>
                                <h4 className="font-bold text-slate-900 text-lg group-hover:text-indigo-700 transition-colors">
                                    {item.title}
                                </h4>
                                <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                                    <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-bold text-slate-600">
                                        {item.category || "Umum"}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock size={12}/> {item.sessions_count || 0} Sesi
                                    </span>
                                    <span className="hidden md:inline">•</span>
                                    <span className="hidden md:inline font-medium text-emerald-600">
                                        {formatRupiah(item.price)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="mt-4 md:mt-0 w-full md:w-auto flex gap-2">
                            <button className="flex-1 md:flex-none px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2">
                                <Video size={16} /> Masuk Kelas
                            </button>
                        </div>
                    </div>
                  ))
              ) : (
                  <div className="p-12 text-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                          <BookOpen size={32} opacity={0.5}/>
                      </div>
                      <p className="text-slate-600 font-medium">Belum ada kelas aktif.</p>
                      <p className="text-sm text-slate-400 mt-1">Mulai buat kelas pertama Anda sekarang!</p>
                  </div>
              )}
           </div>
        </div>

      </div>
    </TeacherLayout>
  );
}

// Komponen Kartu Statistik
function StatCard({ icon: Icon, label, value, color, sub }: any) {
  return (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center relative overflow-hidden group hover:shadow-md transition-all">
      <div className={`${color} w-14 h-14 rounded-2xl text-white flex items-center justify-center mr-5 shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform duration-300`}>
        <Icon size={26} />
      </div>
      <div>
        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">{label}</p>
        <h3 className="text-2xl font-black text-slate-800 tracking-tight">{value}</h3>
        {sub && <p className="text-xs text-slate-500 mt-1 font-medium bg-slate-50 inline-block px-1.5 py-0.5 rounded">{sub}</p>}
      </div>
    </div>
  );
}