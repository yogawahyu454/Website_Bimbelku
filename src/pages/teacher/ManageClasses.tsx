import React, { useState, useEffect } from 'react';
import TeacherLayout from "../../components/TeacherLayout";
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Users, BookOpen, X, Settings2, Plus, UserMinus, 
  Clock, FileText, CheckCircle2, Upload, PenLine, AlertTriangle, 
  Loader2, Link as LinkIcon, Sparkles, MapPin, Video, Map, Lock, Calendar
} from 'lucide-react';

const THEMES = [
  { name: "Ocean", value: "from-blue-600 to-indigo-700", bg: "bg-blue-600" },
  { name: "Royal", value: "from-purple-600 to-pink-600", bg: "bg-purple-600" },
  { name: "Sunset", value: "from-orange-500 to-red-600", bg: "bg-orange-500" },
  { name: "Emerald", value: "from-teal-500 to-emerald-600", bg: "bg-teal-500" },
  { name: "Dark", value: "from-slate-700 to-slate-900", bg: "bg-slate-800" },
];

export default function ManageClasses() {
  const [classes, setClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [viewingStudentsClassId, setViewingStudentsClassId] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState<any>(null); 
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newClassSubject, setNewClassSubject] = useState(""); 
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data);
    } catch (error) {
      console.error("Gagal ambil kelas:", error);
      toast.error("Gagal memuat data kelas.");
    } finally {
      setIsLoading(false);
    }
  };

  const calculateProgress = (sessions: any[]) => {
    if (!sessions || sessions.length === 0) return { completed: 0, total: 0, percentage: 0 };
    const completed = sessions.filter(s => s.is_completed).length; 
    const total = sessions.length;
    const percentage = Math.round((completed / total) * 100);
    return { completed, total, percentage };
  };

  const handleCreateNewClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes`, 
        { subject: newClassSubject }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setClasses([response.data, ...classes]); 
      setIsCreateModalOpen(false);
      setNewClassSubject(""); 
      toast.success("Kelas berhasil dibuat!");
    } catch (error) {
      toast.error("Gagal membuat kelas.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateSession = async (classId: number, sessionIndex: number, sessionId: number, field: string, value: any) => {
    const updatedClasses = classes.map(cls => {
      if (cls.id === classId) {
        const newSessions = [...cls.sessions];
        newSessions[sessionIndex] = { ...newSessions[sessionIndex], [field]: value };
        return { ...cls, sessions: newSessions };
      }
      return cls;
    });
    setClasses(updatedClasses);
    if (selectedClass?.id === classId) {
       setSelectedClass(updatedClasses.find(c => c.id === classId));
    }

    try {
      const token = localStorage.getItem("token");
      const payload = { [field]: value }; 
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/sessions/${sessionId}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (error) {
      console.error("Gagal simpan sesi:", error);
    }
  };

  const handleFileUpload = async (e: any, classId: number, sessionIndex: number, sessionId: number) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading("Mengupload materi...");

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/sessions/${sessionId}`, formData, {
        headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
        }
      });

      const updatedClasses = classes.map(cls => {
        if (cls.id === classId) {
          const newSessions = [...cls.sessions];
          newSessions[sessionIndex] = response.data; 
          return { ...cls, sessions: newSessions };
        }
        return cls;
      });
      setClasses(updatedClasses);
      if (selectedClass?.id === classId) {
         setSelectedClass(updatedClasses.find(c => c.id === classId));
      }

      toast.success("Materi berhasil diupload!", { id: toastId });
    } catch (error) {
      toast.error("Gagal upload file.", { id: toastId });
    }
  };

  const handleToggleStatus = async (classId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'Open' ? 'Closed' : 'Open';
    
    const updateUI = (status: string) => {
        const updated = classes.map(c => c.id === classId ? { ...c, status } : c);
        setClasses(updated);
        if (selectedClass?.id === classId) setSelectedClass(updated.find(c => c.id === classId));
    };
    updateUI(newStatus);

    try {
        const token = localStorage.getItem("token");
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes/${classId}`, { status: newStatus }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        toast.success(`Kelas ${newStatus === 'Open' ? 'dibuka' : 'ditutup'}.`);
    } catch (error) {
        updateUI(currentStatus);
        toast.error("Gagal update status.");
    }
  };

  const handleDeleteClass = async (classId: number) => {
    try {
        const token = localStorage.getItem("token");
        await axios.delete(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes/${classId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        setClasses(classes.filter(c => c.id !== classId));
        setShowConfirmation(null);
        setSelectedClass(null);
        toast.success("Kelas berhasil dihapus permanen.");
    } catch (error) {
        toast.error("Gagal menghapus kelas.");
    }
  };

  const handleEmptyClass = async (classId: number) => {
    try {
        const token = localStorage.getItem("token");
        const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes/${classId}/reset`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const updatedClasses = classes.map(c => c.id === classId ? response.data : c);
        setClasses(updatedClasses);
        
        if (selectedClass?.id === classId) setSelectedClass(response.data);
        
        setShowConfirmation(null);
        toast.success("Kelas berhasil dikosongkan.");
    } catch (error) {
        toast.error("Gagal mereset kelas.");
    }
  };

  const handleUpdateClassDetail = async (classId: number, field: string, value: string) => {
    const updated = classes.map(c => c.id === classId ? { ...c, [field]: value } : c);
    setClasses(updated);
    if (selectedClass?.id === classId) setSelectedClass(updated.find(c => c.id === classId));

    try {
        const token = localStorage.getItem("token");
        await axios.put(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes/${classId}`, { [field]: value }, {
            headers: { Authorization: `Bearer ${token}` }
        });
    } catch (error) {
        console.error("Gagal update detail:", error);
        toast.error("Gagal menyimpan perubahan.");
    }
  };

  const handleRemoveStudent = async (classId: any, studentId: number) => {
    if (!window.confirm("Yakin ingin mengeluarkan siswa ini dari kelas?")) return;

    try {
        const token = localStorage.getItem("token");
        await axios.delete(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/teacher/classes/${classId}/students/${studentId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const updatedClasses = classes.map(cls => {
            if (cls.id === classId) {
                return { 
                    ...cls, 
                    students: cls.students.filter((s: any) => s.id !== studentId) 
                };
            }
            return cls;
        });
        
        setClasses(updatedClasses);
        if (selectedClass?.id === classId) {
           setSelectedClass(updatedClasses.find(c => c.id === classId));
        }
        toast.success("Siswa berhasil dikeluarkan.");
    } catch (error) {
        console.error("Gagal kick siswa:", error);
        toast.error("Gagal mengeluarkan siswa.");
    }
  };


  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600"/></div>;

  return (
    <TeacherLayout title="Kelola Kelas">
      <div className="space-y-8 animate-in fade-in duration-500 pb-10">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Manajemen Kelas</h2>
            <p className="text-slate-500 mt-1">Buat, pantau, dan kelola materi pembelajaran Anda.</p>
          </div>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-slate-800 transition transform active:scale-95 flex items-center gap-2"
          >
            <Plus size={18} /> Tambah Kelas
          </button>
        </div>

        {/* --- GRID CLASS CARDS --- */}
        {classes.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <BookOpen size={40}/>
                </div>
                <p className="text-slate-600 font-bold mb-1">Belum ada kelas aktif</p>
                <p className="text-slate-400 text-sm mb-6">Mulai perjalanan mengajar Anda sekarang.</p>
                <button onClick={() => setIsCreateModalOpen(true)} className="px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-100 transition">Buat Kelas Baru</button>
            </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {classes.map((cls) => {
            const progress = calculateProgress(cls.sessions);
            const isOffline = cls.method === 'offline'; 
            return (
              <div 
                key={cls.id} 
                onClick={() => setSelectedClass(cls)}
                className="group bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col relative"
              >
                <div className={`h-32 bg-gradient-to-br ${cls.theme} p-6 relative flex flex-col justify-between overflow-hidden`}>
                   <div className="absolute inset-0 bg-white/5 opacity-50 mix-blend-overlay"></div>
                   <div className="absolute top-0 right-0 p-6 opacity-20 transform translate-x-4 -translate-y-4">
                       <Sparkles size={60} className="text-white"/>
                   </div>
                   
                   <div className="relative z-10 flex justify-between items-start">
                      <div className="flex gap-1.5">
                         <span className="px-2.5 py-1 bg-black/20 backdrop-blur-md rounded-lg text-white text-[10px] font-bold uppercase tracking-wider border border-white/10">
                            {cls.type || 'Reguler'}
                         </span>
                         {isOffline ? (
                             <span className="px-2.5 py-1 bg-emerald-500 rounded-lg text-white text-[10px] font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                                <MapPin size={10}/> Offline
                             </span>
                          ) : (
                             <span className="px-2.5 py-1 bg-blue-500 rounded-lg text-white text-[10px] font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                                <Video size={10}/> Online
                             </span>
                          )}
                      </div>
                      <Settings2 size={18} className="text-white opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0" />
                   </div>
                   
                   <div className="relative z-10">
                       <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest mb-1">{cls.subject}</p>
                       <h3 className="text-sm md:text-base font-bold text-white leading-snug line-clamp-2 pr-4 min-h-[2.5em]">
                          {cls.title}
                       </h3>
                   </div>
                </div>

                <div className="p-6 pt-5 flex-1 flex flex-col justify-between">
                   <div>
                      {isOffline && (
                         <div className="mb-4 bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center gap-2 text-emerald-800">
                            <MapPin size={16} className="shrink-0"/>
                            <div className="min-w-0">
                               <p className="text-[10px] font-bold uppercase opacity-60">Lokasi Belajar</p>
                               {/* [FIX] Gunakan 'location_name' yang sudah diproses Backend */}
                               <p className="text-xs font-bold truncate">{cls.location_name || "Lokasi Belum Diatur"}</p>
                            </div>
                         </div>
                      )}

                      <div className="flex justify-between items-end mb-2">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</span>
                          <span className="text-sm font-bold text-slate-700">{progress.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 mb-4 overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${cls.theme.replace('from-', 'bg-').split(' ')[0]}`} style={{ width: `${progress.percentage}%` }}></div>
                      </div>
                   </div>
                   
                   <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleToggleStatus(cls.id, cls.status); }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition ${cls.status === 'Open' ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-rose-50 text-rose-600 hover:bg-rose-100'}`}
                      >
                         <div className={`w-1.5 h-1.5 rounded-full ${cls.status === 'Open' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                         {cls.status === 'Open' ? 'Dibuka' : 'Ditutup'}
                      </button>
                      
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs bg-slate-50 px-2 py-1 rounded-lg">
                         <Users size={12}/> {cls.students.length} Siswa
                      </div>
                   </div>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* --- MODAL EDITOR KELAS --- */}
        {selectedClass && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedClass(null)}></div>

            <div className="relative w-full max-w-6xl bg-[#F8F9FC] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] animate-in zoom-in-95 duration-300">
              
              {/* SIDEBAR EDITOR */}
              <div className={`md:w-[320px] p-6 text-white bg-gradient-to-br ${selectedClass.theme} flex flex-col relative shrink-0 overflow-hidden`}>
                <div className="absolute inset-0 bg-black/10"></div>
                
                {/* Header Nav */}
                <div className="relative z-10 flex justify-between items-center mb-8 shrink-0">
                   <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/10 rounded-full backdrop-blur-md">
                      <Settings2 size={14} className="text-white"/>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white">Pengaturan</span>
                   </div>
                   <button onClick={() => setSelectedClass(null)} className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition"><X size={16} /></button>
                </div>

                {/* SCROLLABLE AREA */}
                <div className="relative z-10 space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2 pb-4">
                   <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Nama Kelas</label>
                      <input 
                        type="text" value={selectedClass.title} 
                        onChange={(e) => handleUpdateClassDetail(selectedClass.id, 'title', e.target.value)}
                        className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-xl px-4 py-2.5 font-bold text-sm focus:outline-none focus:bg-white/20 transition"
                      />
                   </div>

                   {/* JADWAL KELAS PRIVAT */}
                   {selectedClass.type === 'Privat' && (
                       <div className="bg-white/10 border border-white/10 rounded-xl p-4 space-y-2 mt-2">
                           <div className="flex items-center gap-2 text-xs font-bold uppercase opacity-80 mb-2">
                               <Calendar size={14}/> Jadwal Rutin Murid
                           </div>
                           
                           {selectedClass.schedules && selectedClass.schedules.length > 0 ? (
                               selectedClass.schedules.map((sch: any, idx: number) => (
                                   <div key={idx} className="flex justify-between text-xs bg-black/20 p-2 rounded-lg items-center">
                                       <span>{sch.day}</span>
                                       <span className="font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-md">{sch.time}</span>
                                   </div>
                               ))
                           ) : (
                               <div className="flex justify-between text-xs bg-black/20 p-2 rounded-lg">
                                   <span>{selectedClass.day || '-'}</span>
                                   <span className="font-bold">{selectedClass.time || '-'}</span>
                               </div>
                           )}
                           
                           <div className="text-[9px] text-white/60 text-center mt-2 italic border-t border-white/10 pt-2">
                               *Sesi akan otomatis dibuat mengikuti hari dan jam di atas.
                           </div>
                       </div>
                   )}

                   <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Warna Tema</label>
                      <div className="flex flex-wrap gap-2">
                          {THEMES.map((t) => (
                             <button 
                                key={t.name}
                                onClick={() => handleUpdateClassDetail(selectedClass.id, 'theme', t.value)}
                                className={`w-6 h-6 rounded-full ${t.bg} border-2 transition-transform hover:scale-110 ${selectedClass.theme === t.value ? 'border-white scale-110 shadow-md' : 'border-white/20'}`}
                                title={t.name}
                             />
                          ))}
                      </div>
                   </div>

                   <div className="bg-black/20 rounded-2xl p-5 border border-white/5">
                      <div className="flex justify-between items-end mb-2">
                         <div>
                             <p className="text-[10px] font-bold opacity-70 uppercase tracking-wider">Kelengkapan Materi</p>
                             <p className="text-2xl font-bold">{calculateProgress(selectedClass.sessions).percentage}%</p>
                         </div>
                         <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                             <FileText size={18} />
                         </div>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1.5">
                         <div className="bg-white h-full rounded-full transition-all" style={{ width: `${calculateProgress(selectedClass.sessions).percentage}%` }}></div>
                      </div>
                   </div>

                   <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-70">Murid Terdaftar</label>
                      <button 
                        onClick={() => setViewingStudentsClassId(selectedClass.id)}
                        className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl font-bold text-xs text-white transition flex items-center justify-between px-4 group"
                      >
                         <span className="flex items-center gap-2"><Users size={14}/> Kelola Murid</span>
                         <span className="bg-white text-slate-900 px-2 py-0.5 rounded-md text-[10px] font-bold min-w-[24px] text-center">
                            {selectedClass.students.length}
                         </span>
                      </button>
                   </div>
                </div>

                {/* ACTIONS BUTTONS */}
                <div className="pt-4 mt-auto border-t border-white/10 grid grid-cols-2 gap-2 relative z-10 bg-inherit shrink-0">
                    <button 
                        onClick={() => setShowConfirmation({ id: selectedClass.id, action: 'empty' })} 
                        className="py-3 bg-orange-500/90 hover:bg-orange-500 text-white rounded-xl font-bold text-[10px] transition text-center shadow-lg"
                    >
                        Reset Data
                    </button>
                    <button 
                        onClick={() => setShowConfirmation({ id: selectedClass.id, action: 'delete' })} 
                        className="py-3 bg-red-500/90 hover:bg-red-500 text-white rounded-xl font-bold text-[10px] transition text-center shadow-lg"
                    >
                        Hapus Kelas
                    </button>
                </div>
              </div>

              {/* MAIN CONTENT EDITOR */}
              <div className="flex-1 flex flex-col min-h-0 bg-[#F8F9FC]">
                 <div className="px-8 py-5 border-b border-slate-200 bg-white flex justify-between items-center shrink-0 shadow-sm z-10 sticky top-0">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">Kurikulum Pembelajaran</h3>
                        <p className="text-xs text-slate-500 font-medium">Atur sesi dan materi untuk murid Anda</p>
                    </div>
                 </div>

                 <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    <div className="relative pl-6 max-w-4xl mx-auto pb-20">
                       <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-slate-200"></div>
                       
                       <div className="space-y-6">
                          {selectedClass.sessions.map((session: any, index: number) => {
                             const isPrivate = selectedClass.type === 'Privat';

                             return (
                             <div key={session.id} className="relative pl-14 group">
                                <div className={`absolute left-0 top-0 w-14 h-14 rounded-2xl border-4 border-[#F8F9FC] flex items-center justify-center z-10 font-bold text-lg transition-all duration-300 ${session.is_completed ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-white text-slate-400 border-slate-200 shadow-sm'}`}>
                                   {session.is_completed ? <CheckCircle2 size={24}/> : index + 1}
                                </div>

                                <div className={`bg-white rounded-[1.5rem] border p-6 transition-all duration-300 ${session.is_completed ? 'border-emerald-100 shadow-sm' : 'border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200'}`}>
                                   
                                   <div className="mb-5">
                                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Topik Bahasan</label>
                                         <div className="relative group/input">
                                            <input 
                                                type="text" 
                                                value={session.title || ""} 
                                                onChange={(e) => handleUpdateSession(selectedClass.id, index, session.id, 'title', e.target.value)} 
                                                className="w-full text-lg pl-0 py-1 bg-transparent border-b border-slate-100 font-bold text-slate-800 outline-none focus:border-indigo-500 transition placeholder:text-slate-300" 
                                                placeholder="Belum ada judul..." 
                                            />
                                            <PenLine size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-300 opacity-0 group-hover/input:opacity-100 transition" />
                                         </div>
                                   </div>
                                   
                                   {/* [FITUR UTAMA] TANGGAL & WAKTU (DISABLED JIKA PRIVAT) */}
                                   <div className="grid grid-cols-2 gap-4 mb-5">
                                      <div className={`p-3 rounded-xl border border-slate-100 relative ${isPrivate ? 'bg-slate-100' : 'bg-slate-50'}`}>
                                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                             Tanggal {isPrivate && <Lock size={10} className="text-orange-500"/>}
                                         </label>
                                         <div className="relative">
                                            <input 
                                                type="date" 
                                                disabled={isPrivate} 
                                                value={session.date || (session.start_time ? session.start_time.split('T')[0] : "")} 
                                                onChange={(e) => handleUpdateSession(selectedClass.id, index, session.id, 'date', e.target.value)} 
                                                className={`w-full bg-transparent font-semibold text-sm outline-none ${isPrivate ? 'text-slate-500 cursor-not-allowed' : 'text-slate-700'}`} 
                                            />
                                            {isPrivate && <Lock size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400"/>}
                                         </div>
                                      </div>
                                      <div className={`p-3 rounded-xl border border-slate-100 relative ${isPrivate ? 'bg-slate-100' : 'bg-slate-50'}`}>
                                         <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                             Waktu (WIB) {isPrivate && <Lock size={10} className="text-orange-500"/>}
                                         </label>
                                         <div className="relative">
                                            <input 
                                                type="time" 
                                                disabled={isPrivate} 
                                                value={session.time || (session.start_time ? new Date(session.start_time).toLocaleTimeString('en-GB', {hour: '2-digit', minute:'2-digit'}) : "")} 
                                                onChange={(e) => handleUpdateSession(selectedClass.id, index, session.id, 'time', e.target.value)} 
                                                className={`w-full bg-transparent font-semibold text-sm outline-none ${isPrivate ? 'text-slate-500 cursor-not-allowed' : 'text-slate-700'}`} 
                                            />
                                            {isPrivate && <Lock size={12} className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400"/>}
                                         </div>
                                      </div>
                                   </div>

                                   <div className="mb-5">
                                      <textarea 
                                        value={session.content || ""} 
                                        onChange={(e) => handleUpdateSession(selectedClass.id, index, session.id, 'content', e.target.value)} 
                                        className="w-full p-4 bg-slate-50 rounded-xl text-sm font-medium text-slate-600 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100 transition resize-none border border-slate-100 focus:border-indigo-200 min-h-[80px]" 
                                        placeholder="Deskripsi materi pembelajaran..." 
                                      />
                                   </div>

                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                      {selectedClass.method === 'offline' ? (
                                        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                                            <div className="flex items-start gap-4">
                                                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
                                                    <MapPin size={20} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Lokasi Belajar</p>
                                                    {/* [FIX] Gunakan location_name dan location_address yang sudah diproses */}
                                                    <p className="font-bold text-gray-900 text-sm">{selectedClass.location_name || "Lokasi Belum Diatur"}</p>
                                                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{selectedClass.location_address || "-"}</p>
                                                </div>
                                            </div>
                                            {selectedClass.maps_link && (
                                                <a href={selectedClass.maps_link} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-xs hover:bg-emerald-100 transition">
                                                    <Map size={14} /> Buka Google Maps
                                                </a>
                                            )}
                                        </div>
                                      ) : (
                                        <div className="relative">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Link Meeting</label>
                                            <div className="relative">
                                                <input 
                                                    type="text" 
                                                    value={session.meet_link || ""} 
                                                    onChange={(e) => handleUpdateSession(selectedClass.id, index, session.id, 'meet_link', e.target.value)} 
                                                    className="w-full pl-10 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-blue-600 outline-none focus:border-blue-400 transition shadow-sm placeholder:text-slate-300 h-full" 
                                                    placeholder="Paste Link Zoom/Meet..." 
                                                />
                                                <LinkIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                            </div>
                                        </div>
                                      )}
                                      
                                      <div className="h-full flex flex-col">
                                          {selectedClass.method === 'online' && <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Materi Pembelajaran</label>}
                                          <label className="cursor-pointer bg-white hover:bg-slate-50 text-slate-600 border border-dashed border-slate-300 hover:border-indigo-400 px-4 py-3 rounded-2xl flex flex-col items-center justify-center gap-3 transition w-full h-full group/file shadow-sm min-h-[140px]">
                                            <div className="p-3 bg-slate-100 rounded-full group-hover/file:bg-indigo-50 group-hover/file:text-indigo-600 transition"><Upload size={20} /></div>
                                            <div className="text-center">
                                                <span className="text-sm font-bold text-slate-700 group-hover/file:text-indigo-600 block mb-1">
                                                    {session.pdf_url ? session.pdf_url.split('/').pop() : "Upload PDF Materi"}
                                                </span>
                                                <span className="text-xs text-slate-400">Klik untuk browse file</span>
                                            </div>
                                            <input type="file" className="hidden" accept="application/pdf" onChange={(e) => handleFileUpload(e, selectedClass.id, index, session.id)} />
                                          </label>
                                      </div>
                                   </div>

                                   <div className="flex justify-end pt-4 border-t border-slate-50">
                                      <button 
                                        onClick={() => handleUpdateSession(selectedClass.id, index, session.id, 'is_completed', !session.is_completed)} 
                                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition ${session.is_completed ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                      >
                                         {session.is_completed ? 'Selesai' : 'Tandai Selesai'}
                                      </button>
                                   </div>
                                </div>
                             </div>
                             );
                          })}
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}

        {viewingStudentsClassId && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
             <div className="bg-white w-full max-w-lg rounded-[2rem] p-8 animate-in zoom-in-95 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                   <div><h3 className="text-xl font-bold text-slate-900">Daftar Murid</h3><p className="text-xs text-slate-500 font-medium">Kelola akses siswa</p></div>
                   <button onClick={() => setViewingStudentsClassId(null)} className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition"><X size={20}/></button>
                </div>
                <div className="space-y-3 max-h-[50vh] overflow-y-auto mb-8 custom-scrollbar pr-2">
                   {classes.find(c => c.id === viewingStudentsClassId)?.students.map((s: any) => (
                      <div key={s.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm shadow-sm">{s.name.charAt(0)}</div>
                            <div><p className="font-bold text-slate-800 text-sm">{s.name}</p></div>
                         </div>
                         <button onClick={() => handleRemoveStudent(viewingStudentsClassId, s.id)} className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition"><UserMinus size={16}/></button>
                      </div>
                   ))}
                </div>
                <button onClick={() => setViewingStudentsClassId(null)} className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition shadow-lg">Tutup</button>
             </div>
          </div>
        )}

        {/* MODAL KONFIRMASI (RESET / HAPUS) */}
        {showConfirmation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
             <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 text-center animate-in zoom-in-95 shadow-2xl">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${showConfirmation.action === 'delete' ? 'bg-rose-100 text-rose-500' : 'bg-amber-100 text-amber-500'}`}>
                   <AlertTriangle size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                   {showConfirmation.action === 'delete' ? "Hapus Permanen?" : "Reset Kelas?"}
                </h3>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed px-4">
                   {showConfirmation.action === 'delete' ? 'Kelas akan dihapus beserta seluruh datanya.' : 'Seluruh progress dan siswa akan dihapus dari kelas ini.'}
                   <br/>Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="flex gap-3">
                   <button onClick={() => setShowConfirmation(null)} className="flex-1 py-3 bg-slate-100 rounded-xl font-bold text-slate-600 text-sm hover:bg-slate-200 transition">Batal</button>
                   <button 
                     onClick={() => showConfirmation.action === 'delete' ? handleDeleteClass(showConfirmation.id) : handleEmptyClass(showConfirmation.id)} 
                     className={`flex-1 py-3 rounded-xl font-bold text-white text-sm transition shadow-lg ${showConfirmation.action === 'delete' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-500 hover:bg-amber-600'}`}
                   >
                     Konfirmasi
                   </button>
                </div>
             </div>
          </div>
        )}

        {isCreateModalOpen && (
           <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-md rounded-[2rem] p-8 animate-in zoom-in-95 shadow-2xl">
                 <h3 className="text-xl font-bold mb-1 text-slate-900">Buat Kelas Baru</h3>
                 <p className="text-sm text-slate-500 mb-6">Masukkan mata pelajaran untuk memulai.</p>
                 <form onSubmit={handleCreateNewClass} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Mata Pelajaran</label>
                        <input 
                            type="text" 
                            placeholder="Contoh: Fisika Dasar" 
                            required 
                            className="w-full p-4 bg-slate-50 rounded-xl font-bold text-slate-800 outline-none border border-slate-200 focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 transition" 
                            value={newClassSubject} 
                            onChange={e => setNewClassSubject(e.target.value)} 
                        />
                    </div>
                    <div className="flex gap-3 pt-2">
                       <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition">Batal</button>
                       <button type="submit" disabled={isCreating || !newClassSubject} className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition shadow-lg">
                          {isCreating ? "Memproses..." : "Buat Kelas"}
                       </button>
                    </div>
                 </form>
              </div>
           </div>
        )}
      </div>
    </TeacherLayout>
  );
}