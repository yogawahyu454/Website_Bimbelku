import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileCheck,
  CreditCard,
  LogOut,
  Search,
  CheckCircle,
  XCircle,
  Menu,
  Eye,
  Ban,
  Unlock,
  TrendingUp,
  Calendar,
  X,
  FileText,
  Clock,
  Wifi,
  MapPin,
  Laptop
} from "lucide-react";

// --- MOCK DATA ---

const initialStats = [
  { label: "Verifikasi Guru", value: "3", sub: "Menunggu", icon: FileCheck, color: "bg-orange-500" },
  { label: "Verifikasi Pembayaran", value: "5", sub: "Perlu Dicek", icon: CreditCard, color: "bg-green-500" },
  { label: "Total Pengguna", value: "1,240", sub: "Aktif", icon: Users, color: "bg-blue-500" },
];

const initialMentors = [
  { 
    id: 1, 
    name: "Budi Santoso", 
    expertise: "Matematika", 
    cv: "cv_budi.pdf", 
    date: "Hari ini, 09:00", 
    email: "budi@gmail.com",
    phone: "081234567890",
    experience: "5 Tahun mengajar di SMA N 1 Jakarta",
    education: "S1 Pendidikan Matematika, UNJ",
    mode: "Online & Offline" // Hybrid
  },
  { 
    id: 2, 
    name: "Siti Aminah", 
    expertise: "B. Inggris", 
    cv: "cv_siti.pdf", 
    date: "Kemarin, 14:30", 
    email: "siti@gmail.com",
    phone: "081987654321",
    experience: "Tutor IELTS selama 3 tahun",
    education: "S1 Sastra Inggris, UI",
    mode: "Online Saja"
  },
  { 
    id: 3, 
    name: "Rudi Hermawan", 
    expertise: "Fisika", 
    cv: "cv_rudi.pdf", 
    date: "12 Jan 2024", 
    email: "rudi@gmail.com",
    phone: "085678901234",
    experience: "Fresh Graduate",
    education: "S1 Fisika Murni, ITB",
    mode: "Offline Saja"
  },
];

const initialPayments = [
  { id: 101, student: "Ahmad Dani", class: "Matematika Dasar (12 SMA)", amount: 150000, date: "10 Menit lalu", proof: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400" },
  { id: 102, student: "Clara Sinta", class: "Bahasa Inggris Conversation", amount: 75000, date: "30 Menit lalu", proof: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400" },
  { id: 103, student: "Doni Tata", class: "Persiapan UTBK Fisika", amount: 400000, date: "1 Jam lalu", proof: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400" },
];

// Data Riwayat Pembayaran (Mock Awal)
const initialPaymentHistory = [
  { id: 901, student: "Rina Nose", class: "Kimia Dasar", amount: 150000, date: "Kemarin", status: "Diterima" },
  { id: 902, student: "Joko Anwar", class: "Sutradara 101", amount: 500000, date: "2 Hari lalu", status: "Ditolak" },
];

const initialUsers = [
  { id: 1, name: "Zara Adhisty", role: "Murid", email: "zara@gmail.com", status: "Aktif" },
  { id: 2, name: "Dr. Tirta", role: "Guru", email: "tirta@bimbel.com", status: "Aktif" },
  { id: 3, name: "Jerome Polin", role: "Guru", email: "jerome@bimbel.com", status: "Blokir" },
  { id: 4, name: "Maudy Ayunda", role: "Murid", email: "maudy@gmail.com", status: "Aktif" },
];

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // State Data
  const [users, setUsers] = useState(initialUsers);
  const [mentors, setMentors] = useState(initialMentors);
  const [payments, setPayments] = useState(initialPayments);
  const [paymentHistory, setPaymentHistory] = useState(initialPaymentHistory);
  
  // State Filter Tab Pembayaran
  const [paymentView, setPaymentView] = useState<"pending" | "history">("pending");

  // State Modal (Pop-up)
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<any>(null);
  const [modalType, setModalType] = useState<"mentor" | "payment" | null>(null);

  // --- ACTIONS ---

  const toggleUserStatus = (id: number) => {
    setUsers(users.map(user => {
      if (user.id === id) {
        return { ...user, status: user.status === "Aktif" ? "Blokir" : "Aktif" };
      }
      return user;
    }));
  };

  const handleMentorAction = (id: number) => {
    setMentors(mentors.filter(m => m.id !== id));
    setModalOpen(false); // Tutup modal jika aksi dilakukan dari dalam modal
  };

  const handlePaymentAction = (id: number, action: "Diterima" | "Ditolak") => {
    // 1. Cari data pembayaran
    const payment = payments.find(p => p.id === id);
    if (!payment) return;

    // 2. Hapus dari list pending
    setPayments(payments.filter(p => p.id !== id));

    // 3. Tambahkan ke history dengan status baru
    const historyItem = {
      id: payment.id,
      student: payment.student,
      class: payment.class,
      amount: payment.amount,
      date: "Baru saja",
      status: action
    };
    setPaymentHistory([historyItem, ...paymentHistory]);
    setModalOpen(false);
  };

  const openModal = (type: "mentor" | "payment", data: any) => {
    setModalType(type);
    setModalData(data);
    setModalOpen(true);
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(num);
  };

  // --- RENDER FUNCTIONS ---

  // 1. MODAL COMPONENT (POP-UP)
  const renderModal = () => {
    if (!modalOpen || !modalData) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 relative">
          
          {/* Header Modal */}
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <h3 className="font-bold text-gray-900 text-lg">
              {modalType === "mentor" ? "Detail Pendaftaran Guru" : "Bukti Pembayaran"}
            </h3>
            <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          {/* Content Modal */}
          <div className="p-6 overflow-y-auto max-h-[70vh]">
            
            {modalType === "mentor" && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-2xl font-bold text-orange-600">
                    {modalData.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">{modalData.name}</h4>
                    <p className="text-gray-500 text-sm">{modalData.email}</p>
                    <p className="text-gray-500 text-sm">{modalData.phone}</p>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center gap-3">
                   {modalData.mode.includes("Online") && modalData.mode.includes("Offline") ? (
                      <Wifi size={20} className="text-blue-600" />
                   ) : modalData.mode.includes("Offline") ? (
                      <MapPin size={20} className="text-blue-600" />
                   ) : (
                      <Laptop size={20} className="text-blue-600" />
                   )}
                   <div>
                      <p className="text-xs text-blue-500 font-bold uppercase">Metode Mengajar</p>
                      <p className="text-sm font-bold text-blue-800">{modalData.mode}</p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 uppercase font-bold">Pendidikan</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{modalData.education}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 uppercase font-bold">Bidang Studi</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{modalData.expertise}</p>
                  </div>
                </div>

                <div>
                   <p className="text-xs text-gray-500 uppercase font-bold mb-2">Pengalaman</p>
                   <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-xl">{modalData.experience}</p>
                </div>

                <div className="mt-4">
                  <p className="text-xs text-gray-500 uppercase font-bold mb-2">File CV</p>
                  <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl bg-gray-50">
                    <FileText className="text-red-500" size={24} />
                    <div className="flex-1">
                       <p className="text-sm font-bold text-gray-900">{modalData.cv}</p>
                       <p className="text-xs text-gray-500">2.4 MB • PDF</p>
                    </div>
                    <button className="text-xs font-bold text-blue-600 hover:underline">Download</button>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                   <button onClick={() => handleMentorAction(modalData.id)} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700">Setujui</button>
                   <button onClick={() => handleMentorAction(modalData.id)} className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100">Tolak</button>
                </div>
              </div>
            )}

            {modalType === "payment" && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                   <p className="text-sm text-gray-500">Total Pembayaran</p>
                   <h2 className="text-3xl font-bold text-green-600">{formatRupiah(modalData.amount)}</h2>
                   <p className="text-sm font-bold text-gray-900 mt-1">{modalData.student}</p>
                   <p className="text-xs text-gray-500">{modalData.class}</p>
                </div>

                <div className="bg-gray-100 rounded-xl p-2 border border-gray-200">
                   {/* Simulasi Gambar Bukti */}
                   <img 
                      src={modalData.proof} 
                      alt="Bukti Transfer" 
                      className="w-full h-64 object-cover rounded-lg"
                   />
                </div>
                
                <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                   <button onClick={() => handlePaymentAction(modalData.id, "Diterima")} className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700">Terima Pembayaran</button>
                   <button onClick={() => handlePaymentAction(modalData.id, "Ditolak")} className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100">Tolak</button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  };

  // 2. DASHBOARD OVERVIEW
  const renderOverview = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* --- STATISTIK KEUANGAN DI DASHBOARD UTAMA (BARU) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg shadow-green-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-20"><TrendingUp size={60} /></div>
          <p className="text-green-100 text-sm font-medium mb-1">Pendapatan Hari Ini</p>
          <h3 className="text-3xl font-bold">{formatRupiah(1250000)}</h3>
          <p className="text-xs text-green-100 mt-2 bg-white/20 inline-block px-2 py-1 rounded-lg">
            +12% dari kemarin
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
           <div className="absolute right-0 top-0 p-4 text-gray-100"><Calendar size={60} /></div>
           <p className="text-gray-500 text-sm font-medium mb-1">Total Pendapatan Bulan Ini</p>
           <h3 className="text-3xl font-bold text-gray-900">{formatRupiah(45000000)}</h3>
           <p className="text-xs text-green-600 mt-2 inline-flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
             <TrendingUp size={12} /> Target tercapai 85%
           </p>
        </div>
      </div>

      {/* STATISTIK OPERASIONAL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {initialStats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center hover:shadow-md transition-shadow">
            <div className={`${stat.color} w-12 h-12 rounded-xl text-white flex items-center justify-center mr-4 shadow-md`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                <span className="text-xs font-medium text-gray-400">{stat.sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <LayoutDashboard size={40} className="text-orange-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Selamat Datang, Admin!</h2>
        <p className="text-gray-500 mt-2 max-w-md mx-auto">
          Pilih menu di sebelah kiri untuk mulai mengelola sistem.
        </p>
      </div>
    </div>
  );

  // 3. TEACHER VERIFICATION
  const renderTeacherVerification = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
             <FileCheck className="text-orange-500" /> Permintaan Verifikasi Guru
          </h2>
          <p className="text-sm text-gray-500">Review data pelamar sebelum menyetujui.</p>
        </div>
        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold">
          {mentors.length} Menunggu
        </span>
      </div>
      
      {mentors.length === 0 ? (
        <div className="p-10 text-center text-gray-500">Tidak ada permintaan verifikasi saat ini.</div>
      ) : (
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
            <tr>
              <th className="px-6 py-4">Nama Pelamar</th>
              <th className="px-6 py-4">Keahlian</th>
              <th className="px-6 py-4">Metode</th>
              <th className="px-6 py-4">Tanggal</th>
              <th className="px-6 py-4 text-center">Detail</th>
              <th className="px-6 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {mentors.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-orange-700 font-bold text-sm border-2 border-white shadow-sm">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{m.name}</p>
                      <p className="text-xs text-gray-500">{m.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-bold border border-blue-100">
                    {m.expertise}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {/* BADGE METODE MENGAJAR */}
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold border ${
                    m.mode.includes('Online') && m.mode.includes('Offline') 
                      ? 'bg-purple-50 text-purple-700 border-purple-100'
                      : m.mode.includes('Online')
                      ? 'bg-cyan-50 text-cyan-700 border-cyan-100'
                      : 'bg-amber-50 text-amber-700 border-amber-100'
                  }`}>
                     {m.mode.includes('Online') && m.mode.includes('Offline') 
                       ? <Wifi size={12} /> 
                       : m.mode.includes('Online') 
                       ? <Laptop size={12} /> 
                       : <MapPin size={12} />}
                     {m.mode}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{m.date}</td>
                <td className="px-6 py-4 text-center">
                  <button 
                    onClick={() => openModal("mentor", m)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold hover:bg-orange-100 hover:text-orange-700 transition-colors"
                  >
                    <Eye size={14} /> Lihat Data
                  </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleMentorAction(m.id)} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 border border-green-200" title="Setujui">
                      <CheckCircle size={18} />
                    </button>
                    <button onClick={() => handleMentorAction(m.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 border border-red-200" title="Tolak">
                      <XCircle size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  // 4. PAYMENTS
  const renderPayments = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Header Statistik */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg shadow-green-500/20 relative overflow-hidden">
          <div className="absolute right-0 top-0 p-4 opacity-20"><TrendingUp size={60} /></div>
          <p className="text-green-100 text-sm font-medium mb-1">Pendapatan Hari Ini</p>
          <h3 className="text-3xl font-bold">{formatRupiah(1250000)}</h3>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
           <div className="absolute right-0 top-0 p-4 text-gray-100"><Calendar size={60} /></div>
           <p className="text-gray-500 text-sm font-medium mb-1">Total Pendapatan Bulan Ini</p>
           <h3 className="text-3xl font-bold text-gray-900">{formatRupiah(45000000)}</h3>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        
        {/* Toggle Filter Tab */}
        <div className="p-4 border-b border-gray-100 flex gap-2">
           <button 
             onClick={() => setPaymentView("pending")}
             className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${paymentView === "pending" ? "bg-orange-600 text-white shadow-md shadow-orange-500/20" : "text-gray-500 hover:bg-gray-50"}`}
           >
             Perlu Verifikasi ({payments.length})
           </button>
           <button 
             onClick={() => setPaymentView("history")}
             className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${paymentView === "history" ? "bg-orange-600 text-white shadow-md shadow-orange-500/20" : "text-gray-500 hover:bg-gray-50"}`}
           >
             Riwayat Transaksi
           </button>
        </div>

        {/* --- VIEW: PENDING PAYMENTS --- */}
        {paymentView === "pending" && (
          <table className="w-full text-left animate-in fade-in">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
              <tr>
                <th className="px-6 py-4">Murid</th>
                <th className="px-6 py-4">Kelas Diambil</th>
                <th className="px-6 py-4">Nominal</th>
                <th className="px-6 py-4">Bukti</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{p.student}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{p.class}</td>
                  <td className="px-6 py-4 font-bold text-green-600">{formatRupiah(p.amount)}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => openModal("payment", p)}
                      className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline hover:text-blue-700"
                    >
                      <Eye size={14} /> Cek Foto
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handlePaymentAction(p.id, "Diterima")}
                        className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-bold hover:bg-green-700 transition-colors"
                      >
                        Terima
                      </button>
                      <button 
                        onClick={() => handlePaymentAction(p.id, "Ditolak")}
                        className="px-3 py-1.5 bg-white border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        Tolak
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-gray-500">Tidak ada pembayaran yang perlu diverifikasi.</td></tr>
              )}
            </tbody>
          </table>
        )}

        {/* --- VIEW: HISTORY PAYMENTS --- */}
        {paymentView === "history" && (
           <table className="w-full text-left animate-in fade-in">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
              <tr>
                <th className="px-6 py-4">Murid</th>
                <th className="px-6 py-4">Kelas</th>
                <th className="px-6 py-4">Nominal</th>
                <th className="px-6 py-4">Waktu</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paymentHistory.map((h) => (
                <tr key={h.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{h.student}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{h.class}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">{formatRupiah(h.amount)}</td>
                  <td className="px-6 py-4 text-xs text-gray-500 flex items-center gap-1">
                     <Clock size={12} /> {h.date}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`inline-flex px-2 py-1 rounded-md text-xs font-bold border ${h.status === 'Diterima' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                      {h.status === 'Diterima' ? <CheckCircle size={12} className="mr-1" /> : <XCircle size={12} className="mr-1" />}
                      {h.status}
                    </span>
                  </td>
                </tr>
              ))}
              {paymentHistory.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-gray-500">Belum ada riwayat transaksi.</td></tr>
              )}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );

  // 5. USER MANAGEMENT
  const renderUsers = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <div>
           <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
             <Users className="text-blue-500" /> Kelola Akun
           </h2>
           <p className="text-sm text-gray-500">Pantau dan kelola akses pengguna.</p>
        </div>
        <div className="relative">
          <input type="text" placeholder="Cari email/nama..." className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 w-64" />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
        </div>
      </div>
      <table className="w-full text-left">
        <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
          <tr>
            <th className="px-6 py-4">Nama User</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Email</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {users.map((u) => (
            <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${u.status === 'Blokir' ? 'bg-red-50/30' : ''}`}>
              <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-md text-xs font-bold border ${u.role === 'Guru' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                  {u.role}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
              <td className="px-6 py-4">
                <span className={`flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-full w-fit ${u.status === 'Aktif' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'Aktif' ? 'bg-green-600' : 'bg-red-600'}`}></span>
                  {u.status}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                {u.status === 'Aktif' ? (
                  <button 
                    onClick={() => toggleUserStatus(u.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors"
                  >
                    <Ban size={14} /> Blokir
                  </button>
                ) : (
                  <button 
                    onClick={() => toggleUserStatus(u.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-green-200 text-green-600 rounded-lg text-xs font-bold hover:bg-green-50 transition-colors"
                  >
                    <Unlock size={14} /> Aktifkan
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      
      {/* --- RENDER MODAL JIKA OPEN --- */}
      {renderModal()}

      {/* Sidebar Mobile Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-full flex flex-col">
          <div className="h-20 flex items-center px-6 border-b border-gray-100">
             <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center mr-3 shadow-md shadow-orange-200">
               <span className="text-white font-bold text-lg">A</span>
             </div>
             <span className="text-lg font-extrabold text-gray-800 tracking-tight">Admin Panel</span>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <NavItem 
              icon={LayoutDashboard} 
              label="Dashboard Utama" 
              active={activeTab === 'overview'} 
              onClick={() => setActiveTab('overview')} 
            />
            
            <div className="pt-6 pb-2 px-2 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Verifikasi</div>
            <NavItem 
              icon={FileCheck} 
              label="Guru Baru" 
              active={activeTab === 'teachers'} 
              onClick={() => setActiveTab('teachers')} 
              badge={mentors.length > 0 ? mentors.length : undefined}
            />
            <NavItem 
              icon={CreditCard} 
              label="Pembayaran Kelas" 
              active={activeTab === 'payments'} 
              onClick={() => setActiveTab('payments')} 
              badge={payments.length > 0 ? payments.length : undefined}
            />
            
            <div className="pt-6 pb-2 px-2 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Database</div>
            <NavItem 
              icon={Users} 
              label="Kelola Akun" 
              active={activeTab === 'users'} 
              onClick={() => setActiveTab('users')} 
            />
          </nav>

          <div className="p-4 border-t border-gray-100">
            <Link to="/login" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors">
              <LogOut size={18} />
              Keluar Sistem
            </Link>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg" onClick={() => setSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
              {activeTab === 'overview' ? 'Dashboard Utama' : 
               activeTab === 'teachers' ? 'Verifikasi Pendaftaran Guru' :
               activeTab === 'payments' ? 'Keuangan & Pembayaran' : 'Manajemen Akun Pengguna'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900">Admin Super</p>
                <p className="text-xs text-gray-500">admin@bimbelku.com</p>
             </div>
             <div className="w-10 h-10 rounded-full bg-orange-100 border-2 border-white shadow-sm flex items-center justify-center text-orange-700 font-bold">
                AD
             </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'teachers' && renderTeacherVerification()}
          {activeTab === 'payments' && renderPayments()}
          {activeTab === 'users' && renderUsers()}
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon: Icon, label, active, onClick, badge }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-3 text-sm font-medium rounded-xl transition-colors mb-1 ${
        active 
          ? 'bg-orange-50 text-orange-700 shadow-sm border border-orange-100' 
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent'
      }`}
    >
      <div className="flex items-center">
        <Icon size={18} className={`mr-3 ${active ? 'text-orange-600' : 'text-gray-400'}`} />
        {label}
      </div>
      {badge && (
        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm shadow-red-200">
          {badge}
        </span>
      )}
    </button>
  );
}