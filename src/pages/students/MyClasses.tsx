import React, { useState, useEffect } from 'react';
import StudentLayout from '../../components/StudentLayout';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  Clock, CheckCircle2, Lock, Video, ChevronRight, X, FileText, 
  Loader2, PlayCircle, AlertCircle, CalendarDays, MapPin, Store, Map, Phone, Calendar, Star
} from 'lucide-react';
import ClassRatingModal from '../../components/ClassRatingModal'; 

const STORAGE_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/storage/`;

export default function MyClasses() {
  const [classes, setClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  
  // State untuk Rating Modal
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [classToRate, setClassToRate] = useState<any>(null);

  useEffect(() => {
    fetchMyClasses();
  }, []);

  const fetchMyClasses = async () => {
    try {
      const token = localStorage.getItem("token");
      // Mengambil data kelas dari ClassroomController -> studentIndex
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/student/classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data);
    } catch (error) {
      console.error("Gagal load kelas:", error);
      toast.error("Gagal memuat daftar kelas.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenRating = (e: React.MouseEvent, cls: any) => {
      e.stopPropagation(); // Mencegah klik card (buka detail) terpanggil
      setClassToRate(cls);
      setRatingModalOpen(true);
  };

  const getSessionStatus = (session: any, index: number, allSessions: any[]) => {
    if (session.is_completed) return 'completed';
    if (index === 0) return 'active';
    const prevSession = allSessions[index - 1];
    if (prevSession && prevSession.is_completed) return 'active';
    return 'locked';
  };

  const formatFullDate = (dateString: string) => {
    if (!dateString) return null;
    return new Intl.DateTimeFormat('id-ID', { 
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
    }).format(new Date(dateString));
  };

  if (isLoading) {
    return (
      <StudentLayout title="Kelas Saya">
        <div className="h-[80vh] flex items-center justify-center">
          <Loader2 className="animate-spin text-indigo-600 w-10 h-10" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout title="Kelas Saya">
      
      {/* MODAL RATING */}
      {ratingModalOpen && classToRate && (
          <ClassRatingModal 
              classData={classToRate}
              onClose={() => setRatingModalOpen(false)}
              onSuccess={fetchMyClasses}
          />
      )}

      <div className="flex flex-col gap-8 pb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Perpustakaan Belajar</h1>
          <p className="text-gray-500 mt-1">Akses semua materi dan rekaman kelasmu di sini.</p>
        </div>

        {/* --- GRID KELAS --- */}
        {classes.length === 0 ? (
           <div className="text-center py-20 bg-gray-50 rounded-[2rem] border-2 border-dashed border-gray-200">
              <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-900">Belum ada kelas aktif</h3>
              <p className="text-gray-500 text-sm mb-6">Kamu belum mendaftar kelas apapun.</p>
              <a href="/search" className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">Cari Guru & Kelas</a>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {classes.map((cls) => {
              const isOffline = cls.method === 'offline';
              const isCompleted = cls.status === 'completed' || cls.progress === 100;

              return (
                <div key={cls.id} onClick={() => setSelectedClass(cls)} className="group bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full">
                  
                  {/* HEADER CARD */}
                  <div className={`h-32 bg-gradient-to-br ${cls.theme || (isOffline ? 'from-emerald-600 to-teal-700' : 'from-blue-600 to-indigo-700')} relative p-6 flex flex-col justify-between`}>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                    <div className="flex justify-between items-start z-10">
                        <span className="px-3 py-1 bg-white/20 backdrop-blur-md border border-white/20 rounded-full text-white text-[10px] font-bold uppercase tracking-wider">{cls.subject}</span>
                        <div className="p-1.5 bg-white/10 rounded-lg text-white">{isOffline ? <MapPin size={16}/> : <Video size={16}/>}</div>
                    </div>
                    <div className="z-10 text-white"><p className="text-xs font-medium opacity-90">Mentor: {cls.mentor}</p></div>
                  </div>

                  {/* BODY CARD */}
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">{cls.title}</h3>
                    
                    <div className="mt-auto pt-6 space-y-4">
                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-xs font-bold text-gray-500 mb-2"><span>Progres ({cls.progress}%)</span><span>{cls.total_sessions} Sesi</span></div>
                          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden shadow-inner">
                              <div className={`h-full bg-gradient-to-r ${cls.theme || (isOffline ? 'from-emerald-500 to-teal-600' : 'from-blue-500 to-blue-600')} rounded-full transition-all duration-1000`} style={{ width: `${cls.progress}%` }}></div>
                          </div>
                        </div>
                        
                        {/* [LOGIKA TOMBOL] */}
                        {isCompleted ? (
                            cls.is_rated ? (
                                <div className="w-full py-3 bg-emerald-50 text-emerald-600 font-bold rounded-xl border border-emerald-100 flex items-center justify-center gap-2 cursor-default select-none animate-in fade-in">
                                    <CheckCircle2 size={18}/> Sudah Diulas
                                </div>
                            ) : (
                                <button 
                                    onClick={(e) => handleOpenRating(e, cls)}
                                    className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white font-bold rounded-xl shadow-lg shadow-yellow-200 transition-all active:scale-95 flex items-center justify-center gap-2 animate-pulse"
                                >
                                    <Star size={18} className="fill-white"/> Beri Ulasan Guru
                                </button>
                            )
                        ) : (
                            <button className={`w-full py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 ${isOffline ? 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white' : 'bg-gray-50 text-gray-700 group-hover:bg-gray-900 group-hover:text-white'}`}>
                              Lanjut Belajar <ChevronRight size={16} />
                            </button>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* --- MODAL DETAIL KELAS --- */}
        {selectedClass && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-md transition-opacity animate-in fade-in" onClick={() => setSelectedClass(null)}></div>

            <div className="relative w-full max-w-[90vw] xl:max-w-[1400px] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[85vh] animate-in zoom-in-95 duration-300 ring-1 ring-gray-900/5">
              
              {/* SIDEBAR DETAIL */}
              <div className={`md:w-[350px] shrink-0 p-8 text-white bg-gradient-to-br ${selectedClass.theme || (selectedClass.method === 'offline' ? 'from-emerald-600 to-teal-800' : 'from-blue-600 to-indigo-700')} flex flex-col justify-between relative overflow-hidden overflow-y-auto custom-scrollbar`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                
                <div className="relative z-10 space-y-6">
                   <button onClick={() => setSelectedClass(null)} className="md:hidden mb-2 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white w-fit transition"><X size={20} /></button>
                   <div>
                       <span className="px-3 py-1 bg-white/20 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4 inline-block">{selectedClass.subject}</span>
                       <h2 className="text-3xl font-bold leading-tight">{selectedClass.title}</h2>
                   </div>
                   <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10">
                      <div className="w-12 h-12 rounded-full bg-white overflow-hidden">
                          {selectedClass.mentor_avatar ? (
                              <img src={selectedClass.mentor_avatar} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                              <div className="w-full h-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                                  {selectedClass.mentor.charAt(0)}
                              </div>
                          )}
                      </div>
                      <div><p className="font-bold text-base">{selectedClass.mentor}</p><p className="text-xs opacity-80 uppercase tracking-wide">Mentor Kelas</p></div>
                   </div>
                </div>

                {selectedClass.schedules && selectedClass.schedules.length > 0 && (
                    <div className="relative z-10 mt-6 bg-black/20 rounded-2xl p-4 border border-white/10">
                        <div className="flex items-center gap-2 mb-3 text-xs font-bold uppercase tracking-wider opacity-80">
                            <Calendar size={14}/> Jadwal Rutin
                        </div>
                        <div className="space-y-2">
                            {selectedClass.schedules.map((sch: any, idx: number) => (
                                <div key={idx} className="flex justify-between text-sm">
                                    <span>{sch.day}</span>
                                    <span className="font-bold">{sch.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-8">
                  <div className="flex justify-between items-end mb-2"><span className="text-xs font-bold opacity-80 uppercase tracking-wider">Progres Belajar</span><span className="text-2xl font-bold tracking-tighter">{selectedClass.progress}%</span></div>
                  <div className="w-full bg-black/20 rounded-full h-2 mb-2 overflow-hidden shadow-inner"><div className="bg-white h-2 rounded-full transition-all duration-1000 shadow-sm" style={{ width: `${selectedClass.progress}%` }}></div></div>
                </div>
              </div>

              {/* CONTENT DETAIL (SESI) */}
              <div className="flex-1 bg-[#F8F9FA] flex flex-col min-h-0 relative">
                <div className="hidden md:flex justify-between items-center px-8 py-6 shrink-0 bg-white border-b border-gray-100 z-10 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3"><div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><PlayCircle size={24}/></div> Alur Pembelajaran</h3>
                  <button onClick={() => setSelectedClass(null)} className="p-3 bg-gray-100 hover:bg-red-50 hover:text-red-500 rounded-full transition text-gray-400"><X size={24} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[#F8F9FA]">
                   
                   {selectedClass.method === 'offline' && (
                     <div className="mb-8 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm grid md:grid-cols-2 gap-6 animate-in slide-in-from-top-4">
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl shrink-0"><MapPin size={20}/></div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Lokasi Belajar</p>
                                    
                                    {/* [FIX] TAMPILKAN ALAMAT BENAR (RUMAH SISWA / LOKASI GURU) */}
                                    <p className="font-bold text-gray-900 leading-tight">{selectedClass.location_name || "Lokasi Belum Diatur"}</p>
                                    <p className="text-sm text-gray-500 mt-1 leading-relaxed whitespace-pre-wrap">{selectedClass.location_address || "-"}</p>
                                
                                </div>
                            </div>
                            
                            {/* [FIX] TOMBOL GOOGLE MAPS */}
                            {selectedClass.maps_link && (
                                <a href={selectedClass.maps_link} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-xs hover:bg-emerald-100 transition">
                                    <Map size={14} /> Buka Google Maps
                                </a>
                            )}
                        </div>
                        <div className="flex flex-col gap-4">
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl shrink-0"><Clock size={20}/></div>
                                <div><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Jam Sesi</p><p className="font-bold text-gray-900 text-lg">{selectedClass.schedules && selectedClass.schedules.length > 0 ? 'Sesuai Jadwal' : (selectedClass.schedule_time || '-')}</p></div>
                            </div>
                            <div className="mt-auto">
                                {selectedClass.teacher_whatsapp ? <a href={`https://wa.me/${selectedClass.teacher_whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] text-white rounded-xl font-bold text-sm shadow-md hover:bg-[#20bd5a] transition"><Phone size={18}/> Hubungi Guru via WA</a> : <div className="text-center text-xs text-gray-400 italic bg-gray-50 p-2 rounded-lg">Nomor WA belum tersedia</div>}
                            </div>
                        </div>
                     </div>
                   )}

                   {selectedClass.sessions.length === 0 ? <div className="flex flex-col items-center justify-center h-40 text-gray-400"><p className="italic">Belum ada materi yang diupload.</p></div> : (
                   <div className="relative max-w-4xl mx-auto">
                      <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-gray-200"></div>
                      <div className="space-y-8">
                        {selectedClass.sessions.map((session: any, index: number) => {
                          const status = getSessionStatus(session, index, selectedClass.sessions);
                          const isLocked = status === 'locked';
                          const isCompleted = status === 'completed';
                          const isActive = status === 'active';

                          return (
                            <div key={session.id} className="relative pl-20 group animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${index * 100}ms` }}>
                              <div className={`absolute left-0 top-0 w-14 h-14 rounded-full border-[6px] border-[#F8F9FA] flex items-center justify-center z-10 font-bold text-lg transition-all duration-300 shadow-md ${isCompleted ? 'bg-green-500 text-white shadow-green-200' : isActive ? 'bg-indigo-600 text-white scale-110 shadow-indigo-300 ring-4 ring-indigo-100' : 'bg-gray-200 text-gray-500'}`}>{isCompleted ? <CheckCircle2 size={24} /> : index + 1}</div>
                              <div className={`p-6 rounded-[1.5rem] border transition-all duration-300 bg-white ${isActive ? 'border-indigo-200 shadow-xl shadow-indigo-100/50' : 'border-gray-100 hover:border-gray-300 shadow-sm hover:shadow-md'} ${isLocked ? 'opacity-60 bg-gray-50 grayscale-[0.8]' : ''}`}>
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                                  <div>
                                    <h4 className={`text-xl font-bold ${isActive ? 'text-indigo-700' : 'text-gray-900'}`}>{session.title || `Pertemuan ${index + 1}`}</h4>
                                    <div className="flex flex-wrap items-center gap-3 mt-1.5">
                                        {(session.date) ? <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-100"><CalendarDays size={14} className="text-indigo-500" /> {formatFullDate(session.date)}</span> : <span className="text-xs text-gray-400 italic">Tanggal belum diatur</span>}
                                        {(session.time) && <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-50 px-2 py-0.5 rounded border border-gray-100"><Clock size={14} className="text-indigo-500" /> {session.time} WIB</span>}
                                    </div>
                                  </div>
                                </div>
                                <p className="text-base text-gray-500 mb-6 leading-relaxed">{session.content || "Materi pembelajaran akan dibahas pada sesi ini."}</p>
                                {!isLocked ? (
                                  <div className="flex flex-wrap gap-3">
                                    {selectedClass.method === 'online' && (session.meet_link ? <a href={session.meet_link} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-3 bg-gray-900 hover:bg-black text-white rounded-xl text-sm font-bold transition shadow-lg shadow-gray-200 hover:-translate-y-1 active:scale-95"><Video size={16} /> Join Live Class</a> : <div className="flex items-center gap-2 px-5 py-3 bg-gray-100 text-gray-400 rounded-xl text-sm font-bold cursor-not-allowed border border-gray-200"><Video size={16} /> Link Belum Tersedia</div>)}
                                    {selectedClass.method === 'offline' && <div className="flex items-center gap-2 px-5 py-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-sm font-bold shadow-sm cursor-default"><MapPin size={16} /> Sesi Tatap Muka</div>}
                                    {session.pdf_url && <a href={`${STORAGE_URL}${session.pdf_url}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 rounded-xl text-sm font-bold transition shadow-sm hover:-translate-y-1 active:scale-95"><FileText size={16} /> Download Materi</a>}
                                  </div>
                                ) : <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-4 py-3 rounded-xl w-fit border border-gray-200"><Lock size={14} /> Sesi Terkunci</div>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                   </div>
                   )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 8px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 10px; border: 2px solid #FDFDFD; }`}</style>
    </StudentLayout>
  );
}