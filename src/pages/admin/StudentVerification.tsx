import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout"; 
import axios from "axios";
import { toast } from "sonner";
import { 
  CheckCircle2, XCircle, User, Calendar, Mail, Loader2, 
  ShieldAlert, Search, Eye, X, GraduationCap, School, History, UserCheck, ChevronDown
} from "lucide-react";

export default function StudentVerification() {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  
  const [pendingStudents, setPendingStudents] = useState<any[]>([]);
  const [historyStudents, setHistoryStudents] = useState<any[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // State untuk Pagination (Limit Tampilan)
  const [visibleCount, setVisibleCount] = useState(5);
  
  // State untuk Modal Detail
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // FETCH DATA SAAT TAB BERUBAH
  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // RESET LIMIT SAAT TAB ATAU PENCARIAN BERUBAH
  useEffect(() => {
    setVisibleCount(5);
  }, [activeTab, searchTerm]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      if (activeTab === 'pending') {
        const res = await axios.get("http://127.0.0.1:8000/api/admin/pending-students", { headers });
        setPendingStudents(res.data);
      } else {
        const res = await axios.get("http://127.0.0.1:8000/api/admin/student-history", { headers });
        setHistoryStudents(res.data);
      }
    } catch (error) {
      console.error("Gagal load data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (userId: number, action: 'approve' | 'reject') => {
    if(selectedStudent) setSelectedStudent(null);
    if(!confirm(action === 'approve' ? "Aktifkan murid ini?" : "Tolak pendaftaran murid ini?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.post("http://127.0.0.1:8000/api/admin/verify-student", 
        { user_id: userId, action }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(action === 'approve' ? "Murid berhasil diaktifkan" : "Murid ditolak");
      
      // Refresh list di frontend
      setPendingStudents(pendingStudents.filter(s => s.id !== userId));
      
      // Jika di tab history, refresh data agar status terupdate
      if(activeTab === 'history') fetchData();

    } catch (error) {
      toast.error("Gagal memproses verifikasi.");
    }
  };

  // 1. FILTER DATA (SEARCH BY NAMA / EMAIL)
  const currentData = activeTab === 'pending' ? pendingStudents : historyStudents;
  const filteredData = currentData.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 2. LIMIT TAMPILAN (PAGINATION)
  const displayedData = filteredData.slice(0, visibleCount);

  // Fungsi Load More
  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 5);
  };

  return (
    <AdminLayout title="Validasi Murid">
      <div className="space-y-6 animate-in fade-in duration-500 pb-10">
        
        {/* HEADER & SEARCH */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <div>
                <h2 className="text-xl font-bold text-slate-800 tracking-tight">Verifikasi Murid</h2>
                <p className="text-slate-500 text-sm">Kelola akses siswa baru.</p>
            </div>
            
            <div className="relative w-full md:w-auto">
                <input 
                    type="text" 
                    placeholder="Cari nama siswa..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-slate-900/10 w-full md:w-64 transition-all"
                />
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/>
            </div>
        </div>

        {/* --- TABS NAVIGATION --- */}
        <div className="flex p-1 bg-slate-100 rounded-xl w-fit">
            <button 
                onClick={() => setActiveTab('pending')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'pending' 
                    ? "bg-white text-slate-900 shadow-sm" 
                    : "text-slate-500 hover:text-slate-700"
                }`}
            >
                <ShieldAlert size={16}/> Menunggu ({pendingStudents.length})
            </button>
            <button 
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'history' 
                    ? "bg-white text-slate-900 shadow-sm" 
                    : "text-slate-500 hover:text-slate-700"
                }`}
            >
                <History size={16}/> Riwayat
            </button>
        </div>

        {/* LIST TABEL */}
        {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-400" size={32}/></div>
        ) : displayedData.length > 0 ? (
            <div className="space-y-4">
                <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
                                <tr>
                                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Profil Siswa</th>
                                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Sekolah & Kelas</th>
                                    {activeTab === 'history' && (
                                        <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Status</th>
                                    )}
                                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Tanggal</th>
                                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {displayedData.map((student) => (
                                    <tr key={student.id} className="hover:bg-slate-50/50 transition group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md text-white ${
                                                    activeTab === 'history' && student.status === 'rejected' 
                                                    ? "bg-rose-500 shadow-rose-200" 
                                                    : "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-200"
                                                }`}>
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{student.name}</p>
                                                    <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-0.5">
                                                        <Mail size={10}/> {student.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-slate-600">
                                                <p className="font-bold text-xs flex items-center gap-1.5">
                                                    <School size={12} className="text-slate-400"/>
                                                    {student.school_name || "-"}
                                                </p>
                                                <p className="text-[10px] text-slate-400 mt-0.5 ml-4 flex items-center gap-1">
                                                    <GraduationCap size={10}/> {student.grade || "-"}
                                                </p>
                                            </div>
                                        </td>

                                        {/* Kolom Status (History Only) */}
                                        {activeTab === 'history' && (
                                            <td className="px-6 py-4">
                                                {student.status === 'active' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-bold uppercase tracking-wide">
                                                        <CheckCircle2 size={12}/> Diterima
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-100 text-[10px] font-bold uppercase tracking-wide">
                                                        <XCircle size={12}/> Ditolak
                                                    </span>
                                                )}
                                            </td>
                                        )}

                                        <td className="px-6 py-4 text-slate-500">
                                            <div className="flex items-center gap-2 text-xs">
                                                <Calendar size={12} className="text-slate-400"/> 
                                                {new Date(student.created_at).toLocaleDateString("id-ID", {
                                                    day: 'numeric', month: 'short', year: 'numeric'
                                                })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => setSelectedStudent(student)}
                                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition text-xs font-bold"
                                            >
                                                <Eye size={14}/> {activeTab === 'pending' ? 'Cek' : 'Detail'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* TOMBOL LIHAT SELENGKAPNYA */}
                {visibleCount < filteredData.length && (
                    <div className="flex justify-center pt-2">
                        <button 
                            onClick={handleLoadMore}
                            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:text-blue-600 transition shadow-sm"
                        >
                            Lihat Selengkapnya <ChevronDown size={16}/>
                        </button>
                    </div>
                )}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-slate-100 border-dashed text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                    {activeTab === 'pending' ? <UserCheck size={32}/> : <History size={32}/>}
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                    {searchTerm ? "Tidak ditemukan" : (activeTab === 'pending' ? "Tidak ada pendaftaran" : "Belum ada riwayat")}
                </h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto mt-1">
                   {searchTerm ? `Tidak ada siswa dengan nama "${searchTerm}"` : "Data akan muncul di sini."}
                </p>
            </div>
        )}

        {/* --- MODAL DETAIL SISWA --- */}
        {selectedStudent && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedStudent(null)}>
                <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
                    
                    {/* Header Modal */}
                    <div className="bg-slate-50 p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-800">Detail Siswa</h3>
                        <button onClick={() => setSelectedStudent(null)} className="p-2 bg-white rounded-full hover:bg-slate-200 transition text-slate-400 hover:text-slate-600">
                            <X size={18}/>
                        </button>
                    </div>

                    {/* Body Modal */}
                    <div className="p-6 space-y-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-4 shadow-inner">
                                <User size={40}/>
                            </div>
                            <h4 className="text-xl font-black text-slate-900">{selectedStudent.name}</h4>
                            <p className="text-slate-500 text-sm font-medium">{selectedStudent.email}</p>
                            
                            {/* Badge Status */}
                            <div className="mt-2">
                                {selectedStudent.status === 'pending' && <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-[10px] font-bold uppercase tracking-wider">Menunggu Verifikasi</span>}
                                {selectedStudent.status === 'active' && <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-wider">Aktif</span>}
                                {selectedStudent.status === 'rejected' && <span className="px-3 py-1 bg-rose-100 text-rose-600 rounded-full text-[10px] font-bold uppercase tracking-wider">Ditolak</span>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Asal Sekolah</p>
                                <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
                                    <School size={16}/> {selectedStudent.school_name || "-"}
                                </div>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Kelas</p>
                                <div className="flex items-center gap-2 font-bold text-slate-700 text-sm">
                                    <GraduationCap size={16}/> {selectedStudent.grade || "-"}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions (Hanya jika pending) */}
                    {activeTab === 'pending' && (
                        <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => handleVerify(selectedStudent.id, 'reject')}
                                className="py-3 bg-white border border-rose-100 text-rose-600 rounded-xl font-bold text-sm hover:bg-rose-50 transition shadow-sm"
                            >
                                Tolak
                            </button>
                            <button 
                                onClick={() => handleVerify(selectedStudent.id, 'approve')}
                                className="py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition shadow-lg shadow-slate-200"
                            >
                                Terima
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}

      </div>
    </AdminLayout>
  );
}