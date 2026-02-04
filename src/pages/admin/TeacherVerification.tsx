import { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { 
  FileCheck, Eye, CheckCircle, XCircle, X, Wifi, 
  MapPin, FileText, Search, AlertCircle, Send, Loader2,
  History, Download
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

export default function TeacherVerification() {
  // State Utama
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [mentors, setMentors] = useState<any[]>([]);
  const [historyMentors, setHistoryMentors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State Modal & Aksi
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  // --- 1. FETCH DATA (PENDING & HISTORY) ---
  const fetchPendingTeachers = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://127.0.0.1:8000/api/admin/pending-teachers", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMentors(res.data);
    } catch (error) { console.error(error); } 
    finally { setIsLoading(false); }
  };

  const fetchHistoryTeachers = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://127.0.0.1:8000/api/admin/history-teachers", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistoryMentors(res.data);
    } catch (error) { console.error(error); }
    finally { setIsLoading(false); }
  };

  // Efek saat ganti Tab
  useEffect(() => {
    if (activeTab === 'pending') fetchPendingTeachers();
    else fetchHistoryTeachers();
  }, [activeTab]);

  // --- 2. LOGIKA VERIFIKASI ---
  const handleVerification = async (status: 'active' | 'rejected') => {
    if (!selectedMentor) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://127.0.0.1:8000/api/admin/verify-teacher", {
        user_id: selectedMentor.id,
        status: status,
        reject_reason: status === 'rejected' ? rejectReason : null
      }, { headers: { Authorization: `Bearer ${token}` } });

      // Refresh data pending setelah aksi
      setMentors(mentors.filter(m => m.id !== selectedMentor.id));
      closeModal();
      toast.success(status === 'active' ? "Guru Diterima" : "Guru Ditolak");
      
    } catch (error) {
      toast.error("Gagal memproses.");
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedMentor(null);
    setIsRejecting(false);
    setRejectReason("");
  };

  // Filter Data Sesuai Tab & Search
  const currentData = activeTab === 'pending' ? mentors : historyMentors;
  const filteredData = currentData.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Verifikasi Guru">
      
      {/* --- TAB SWITCHER --- */}
      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition ${activeTab === 'pending' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
        >
          <FileCheck size={18} /> Permintaan Masuk
          {mentors.length > 0 && <span className="bg-white text-orange-600 px-2 py-0.5 rounded-full text-xs">{mentors.length}</span>}
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition ${activeTab === 'history' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
        >
          <History size={18} /> Riwayat Verifikasi
        </button>
      </div>

      {/* --- MODAL DETAIL --- */}
      {modalOpen && selectedMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 relative">
            
            {/* Header Modal */}
            <div className={`px-6 py-4 border-b border-gray-100 flex justify-between items-center ${isRejecting ? 'bg-red-50' : 'bg-gray-50'}`}>
              <h3 className={`font-bold text-lg ${isRejecting ? 'text-red-700' : 'text-gray-900'}`}>{isRejecting ? "Konfirmasi Penolakan" : "Detail Guru"}</h3>
              <button onClick={closeModal}><X size={24} className="text-gray-400 hover:text-gray-600" /></button>
            </div>
            
            <div className="p-6 max-h-[75vh] overflow-y-auto">
               {!isRejecting ? (
                 <div className="space-y-5 animate-in slide-in-from-left-4">
                    {/* Profil Singkat */}
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-2xl font-bold text-orange-600 uppercase">{selectedMentor.name.charAt(0)}</div>
                        <div>
                            <h4 className="text-xl font-bold text-gray-900">{selectedMentor.name}</h4>
                            <p className="text-gray-500 text-sm">{selectedMentor.email}</p>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border mt-1 inline-block ${selectedMentor.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : selectedMentor.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                                Status: {selectedMentor.status.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    {/* Grid Info */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-400 font-bold uppercase">Keahlian</p>
                            <p className="font-bold text-gray-800">{selectedMentor.teacher_profile?.expertise || "-"}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <p className="text-xs text-gray-400 font-bold uppercase">Metode</p>
                            <p className="font-bold text-gray-800 capitalize">{selectedMentor.teacher_profile?.teaching_method || "-"}</p>
                        </div>
                    </div>

                    {/* --- BAGIAN CV PDF (BARU) --- */}
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-2">Dokumen Pendukung</p>
                        {selectedMentor.teacher_profile?.cv_file ? (
                             <a 
                                href={`http://127.0.0.1:8000/storage/${selectedMentor.teacher_profile.cv_file}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:bg-orange-50 hover:border-orange-200 transition group cursor-pointer"
                             >
                                <div className="p-2 bg-red-100 text-red-600 rounded-lg group-hover:bg-red-200">
                                    <FileText size={24} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-900">Curriculum Vitae (CV)</p>
                                    <p className="text-xs text-gray-500">Klik untuk melihat/download PDF</p>
                                </div>
                                <Download size={18} className="text-gray-400 group-hover:text-orange-600"/>
                             </a>
                        ) : (
                            <div className="p-3 bg-gray-100 rounded-xl text-sm text-gray-500 italic">Tidak ada file CV diupload.</div>
                        )}
                    </div>
                    
                    {/* Link LinkedIn */}
                    {selectedMentor.teacher_profile?.linkedin && (
                        <div>
                             <p className="text-xs text-gray-500 uppercase font-bold mb-1">LinkedIn</p>
                             <a href={selectedMentor.teacher_profile.linkedin} target="_blank" className="text-blue-600 text-sm hover:underline truncate block">{selectedMentor.teacher_profile.linkedin}</a>
                        </div>
                    )}

                    {/* Tombol Aksi (Hanya muncul jika Status masih Pending) */}
                    {selectedMentor.status === 'pending' && (
                        <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
                            <button onClick={() => handleVerification('active')} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 shadow-lg shadow-green-500/20 flex items-center justify-center gap-2">
                                <CheckCircle size={18} /> Terima
                            </button>
                            <button onClick={() => setIsRejecting(true)} className="flex-1 py-3 bg-white border-2 border-red-100 text-red-600 rounded-xl font-bold hover:bg-red-50 flex items-center justify-center gap-2">
                                <XCircle size={18} /> Tolak
                            </button>
                        </div>
                    )}
                 </div>
               ) : (
                 // Tampilan Form Tolak
                 <div className="space-y-4 animate-in slide-in-from-right-4">
                    <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex gap-3">
                        <AlertCircle className="text-red-600 shrink-0" size={20} />
                        <p className="text-sm text-red-800">Menolak <strong>{selectedMentor.name}</strong>.</p>
                    </div>
                    <textarea 
                        rows={4} 
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-sm" 
                        placeholder="Tulis alasan penolakan..." 
                        value={rejectReason} 
                        onChange={(e) => setRejectReason(e.target.value)} 
                    />
                    <div className="flex gap-3 mt-4">
                        <button onClick={() => setIsRejecting(false)} className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold">Batal</button>
                        <button onClick={() => handleVerification('rejected')} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"><Send size={18} /> Kirim</button>
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>
      )}

      {/* --- TABEL UTAMA --- */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar Search */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center gap-4">
           <h2 className="text-lg font-bold text-gray-900 hidden sm:block">
             {activeTab === 'pending' ? 'Daftar Menunggu Konfirmasi' : 'Riwayat Keputusan'}
           </h2>
           <div className="relative w-full sm:w-72">
             <input type="text" placeholder="Cari nama..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
             <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
           </div>
        </div>
        
        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
                <tr>
                    <th className="px-6 py-4">Nama</th>
                    <th className="px-6 py-4">Keahlian</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-center">Aksi</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                  <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-500"><Loader2 className="animate-spin inline mr-2"/> Memuat data...</td></tr>
              ) : filteredData.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-500">Tidak ada data ditemukan.</td></tr>
              ) : (
                filteredData.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                            <div className="font-bold text-gray-900">{m.name}</div>
                            <div className="text-xs text-gray-400">{m.email}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{m.teacher_profile?.expertise || "-"}</td>
                        <td className="px-6 py-4 text-center">
                            {m.status === 'pending' && <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-bold">Pending</span>}
                            {m.status === 'active' && <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">Diterima</span>}
                            {m.status === 'rejected' && <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-bold">Ditolak</span>}
                        </td>
                        <td className="px-6 py-4 text-center">
                            <button onClick={() => { setSelectedMentor(m); setModalOpen(true); }} className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold hover:bg-orange-100 hover:text-orange-700 transition">
                                <Eye size={14} /> Detail
                            </button>
                        </td>
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}