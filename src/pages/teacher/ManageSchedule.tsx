import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Clock, Save, Plus, X, AlertCircle, Calendar, Check, ChevronRight, Zap, Power } from 'lucide-react';
import TeacherLayout from '../../components/TeacherLayout'; 

// Jam-jam populer untuk "Quick Pick"
const QUICK_TIMES = ["09:00", "10:00", "13:00", "15:00", "16:00", "18:30", "19:00"];

export default function ManageSchedule() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // State untuk input manual
  const [timeInputs, setTimeInputs] = useState<{[key: number]: string}>({});

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://127.0.0.1:8000/api/teacher/schedule", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSchedules(response.data);
    } catch (error) {
      console.error("Gagal load jadwal:", error);
      toast.error("Gagal memuat jadwal.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleDay = (index: number) => {
    const newSchedules = [...schedules];
    newSchedules[index].is_active = !newSchedules[index].is_active;
    setSchedules(newSchedules);
  };

  // Helper untuk menambah slot (bisa dari input manual atau quick pick)
  const addSlotLogic = (index: number, timeVal: string) => {
    if (!timeVal) return;

    const newSchedules = [...schedules];
    const currentSlots = newSchedules[index].slots || [];

    if (currentSlots.includes(timeVal)) {
        toast.warning(`Jam ${timeVal} sudah ada.`);
        return;
    }

    newSchedules[index].slots = [...currentSlots, timeVal].sort();
    setSchedules(newSchedules);
  };

  // Handler Input Manual
  const handleAddSlotManual = (index: number) => {
    addSlotLogic(index, timeInputs[index]);
    setTimeInputs(prev => ({ ...prev, [index]: "" })); 
  };

  // Handler Quick Pick
  const handleQuickAdd = (index: number, time: string) => {
    addSlotLogic(index, time);
  };

  const handleRemoveSlot = (dayIndex: number, slotIndex: number) => {
    const newSchedules = [...schedules];
    newSchedules[dayIndex].slots.splice(slotIndex, 1);
    setSchedules(newSchedules);
  };

  const saveSchedule = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://127.0.0.1:8000/api/teacher/schedule", {
        schedules: schedules
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Jadwal berhasil disimpan!");
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Gagal menyimpan jadwal.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <TeacherLayout title="Atur Jadwal">
      <div className="max-w-7xl mx-auto pb-24 font-sans text-slate-800">
        
        {/* HEADER SECTION - Glass Effect */}
        <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-100 py-6 mb-10 transition-all">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-1">
             <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
                   <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200">
                      <Calendar size={24} strokeWidth={2.5}/>
                   </div>
                   Manajemen Waktu
                </h1>
                <p className="text-slate-500 font-medium text-sm mt-1.5 ml-1">
                   Atur ketersediaan slot mengajar Anda secara real-time.
                </p>
             </div>
             
             <button 
                onClick={saveSchedule}
                disabled={isSaving || isLoading}
                className="group flex items-center gap-3 px-8 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:shadow-indigo-200 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
             >
                {isSaving ? <span className="animate-spin"><Clock size={20}/></span> : <Save size={20} className="group-hover:scale-110 transition-transform"/>}
                <span>Simpan Perubahan</span>
             </button>
          </div>
        </div>

        {/* LOADING STATE */}
        {isLoading ? (
             <div className="min-h-[400px] flex flex-col items-center justify-center space-y-4">
                <div className="relative">
                   <div className="w-16 h-16 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
                   <div className="absolute inset-0 flex items-center justify-center text-indigo-600 font-bold text-xs">Loading</div>
                </div>
                <p className="text-slate-400 font-medium animate-pulse">Menyiapkan data jadwal...</p>
             </div>
        ) : (
             <div className="grid grid-cols-1 gap-8">
                {schedules.map((item, index) => (
                  <div 
                    key={item.day} 
                    className={`
                      relative group overflow-hidden rounded-[2.5rem] border-2 transition-all duration-500 ease-out
                      ${item.is_active 
                        ? 'bg-white border-indigo-50 hover:border-indigo-200 shadow-[0_20px_40px_-15px_rgba(99,102,241,0.1)]' 
                        : 'bg-slate-50 border-slate-100 opacity-80'}
                    `}
                  >
                    {/* INDICATOR STRIP */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-500 ${item.is_active ? 'bg-gradient-to-b from-indigo-500 to-purple-600' : 'bg-slate-300'}`}></div>

                    <div className="p-8 flex flex-col xl:flex-row gap-10">
                        
                        {/* 1. SECTION HARI & STATUS (KIRI) */}
                        <div className="xl:w-64 shrink-0 flex flex-row xl:flex-col items-center xl:items-start justify-between gap-6 xl:border-r border-slate-100 xl:pr-10">
                            <div>
                                <h3 className={`text-3xl font-black tracking-tight ${item.is_active ? 'text-slate-900' : 'text-slate-400'}`}>
                                   {item.day}
                                </h3>
                                <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${item.is_active ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
                                   {item.is_active ? <Zap size={10} fill="currentColor"/> : <Power size={10}/>}
                                   {item.is_active ? 'Status: Aktif' : 'Status: Libur'}
                                </div>
                            </div>
                            
                            {/* MODERN TOGGLE SWITCH */}
                            <label className="relative inline-flex items-center cursor-pointer select-none">
                              <input type="checkbox" className="sr-only peer" checked={item.is_active} onChange={() => handleToggleDay(index)} />
                              <div className="w-20 h-10 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-10 peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-8 after:w-8 after:transition-all after:duration-300 peer-checked:bg-indigo-600 shadow-inner flex items-center justify-between px-3">
                                 <span className={`text-[10px] font-bold text-white transition-opacity ${item.is_active ? 'opacity-100' : 'opacity-0'}`}>ON</span>
                                 <span className={`text-[10px] font-bold text-slate-500 transition-opacity ${!item.is_active ? 'opacity-100' : 'opacity-0'}`}>OFF</span>
                              </div>
                            </label>
                        </div>

                        {/* 2. SECTION ISI SLOT (KANAN) */}
                        <div className="flex-1 min-w-0">
                            {item.is_active ? (
                               <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                                    
                                    {/* LIST JAM AKTIF */}
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <Clock size={14}/> Jam Terjadwal
                                        </p>
                                        <div className="flex flex-wrap gap-3">
                                            {item.slots && item.slots.length > 0 ? (
                                                item.slots.map((slot: string, sIdx: number) => (
                                                    <div 
                                                      key={sIdx} 
                                                      onClick={() => handleRemoveSlot(index, sIdx)}
                                                      className="group relative cursor-pointer pl-5 pr-10 py-3 bg-white border border-indigo-100 hover:border-red-200 hover:bg-red-50 text-indigo-900 hover:text-red-600 rounded-2xl font-bold text-sm shadow-sm hover:shadow-md transition-all duration-300"
                                                      title="Hapus jam ini"
                                                    >
                                                        {slot}
                                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-indigo-50 group-hover:bg-red-200 rounded-full flex items-center justify-center transition-colors">
                                                            <X size={12} className="text-indigo-400 group-hover:text-red-600"/>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="flex items-center gap-3 px-5 py-4 bg-slate-50/50 border border-dashed border-slate-300 rounded-2xl w-full">
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-400"><AlertCircle size={16}/></div>
                                                    <span className="text-slate-400 text-sm font-medium">Belum ada jam. Silakan tambah di bawah.</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* AREA INPUT (QUICK & MANUAL) */}
                                    <div className="bg-slate-50/80 p-6 rounded-[2rem] border border-slate-100">
                                        
                                        {/* Quick Picks */}
                                        <div className="mb-6">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Rekomendasi Waktu</p>
                                            <div className="flex flex-wrap gap-2">
                                                {QUICK_TIMES.map(time => (
                                                    <button 
                                                        key={time}
                                                        onClick={() => handleQuickAdd(index, time)}
                                                        className="px-4 py-2 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl text-xs font-bold text-slate-600 transition-all shadow-sm active:scale-95"
                                                    >
                                                        + {time}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Manual Input */}
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Input Manual</p>
                                            <div className="flex items-center gap-3 max-w-md">
                                                <div className="relative grow">
                                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                                                        <Clock size={18}/>
                                                    </div>
                                                    <input 
                                                        type="time" 
                                                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition shadow-sm cursor-pointer"
                                                        value={timeInputs[index] || ""}
                                                        onChange={(e) => setTimeInputs(prev => ({ ...prev, [index]: e.target.value }))}
                                                    />
                                                </div>
                                                <button 
                                                    onClick={() => handleAddSlotManual(index)}
                                                    disabled={!timeInputs[index]}
                                                    className="px-6 py-3 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 active:scale-95 shrink-0"
                                                >
                                                    <Plus size={18} /> <span className="hidden sm:inline">Tambah</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                               </div>
                            ) : (
                               <div className="h-full min-h-[150px] flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                                      <Power size={20} className="text-slate-300"/>
                                  </div>
                                  <span className="font-medium text-sm">Hari ini diliburkan / Non-aktif.</span>
                                  <p className="text-slate-400/60 text-xs mt-1">Aktifkan toggle di sebelah kiri untuk mulai mengatur jam.</p>
                               </div>
                            )}
                        </div>
                    </div>
                  </div>
                ))}
             </div>
        )}

        {/* FOOTER INFO - Floating Style */}
        <div className="mt-12 mx-auto max-w-4xl">
            <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-[2rem] border border-blue-100/50 flex flex-col md:flex-row gap-5 items-start shadow-sm">
                <div className="p-3 bg-white rounded-2xl text-indigo-600 shadow-md shrink-0">
                    <AlertCircle size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-indigo-900 mb-2">Tips Mengatur Jadwal Efektif</h4>
                  <ul className="space-y-2 text-sm text-indigo-800/80 font-medium">
                      <li className="flex items-start gap-2">
                          <ChevronRight size={16} className="mt-0.5 shrink-0 text-indigo-400"/>
                          Pastikan Anda hanya memasukkan <strong>Waktu Mulai</strong> sesi saja.
                      </li>
                      <li className="flex items-start gap-2">
                          <ChevronRight size={16} className="mt-0.5 shrink-0 text-indigo-400"/>
                          Durasi per sesi akan mengikuti paket yang dipilih murid (misal: 60/90 menit).
                      </li>
                      <li className="flex items-start gap-2">
                          <ChevronRight size={16} className="mt-0.5 shrink-0 text-indigo-400"/>
                          Jika ada halangan mendadak, segera <strong>matikan toggle hari</strong> tersebut agar tidak ada booking baru yang masuk.
                      </li>
                  </ul>
                </div>
            </div>
        </div>

      </div>
    </TeacherLayout>
  );
}