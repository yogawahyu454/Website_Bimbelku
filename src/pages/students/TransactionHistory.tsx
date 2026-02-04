import { useState, useEffect } from "react";
import StudentLayout from "../../components/StudentLayout";
import { 
  Search, Clock, CheckCircle2, XCircle, 
  AlertTriangle, Receipt, Calendar, Eye, X, ChevronDown 
} from "lucide-react";
import axios from "axios";

// Helper Format Rupiah
const formatRupiah = (num: number) => 
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);

// Helper URL Gambar (Sesuaikan dengan domain Laravel)
const STORAGE_URL = "http://127.0.0.1:8000/storage/";

export default function TransactionHistory() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all"); 
  
  // State untuk "Lihat Selengkapnya"
  const [visibleCount, setVisibleCount] = useState(5);

  // State untuk Modal Bukti Bayar
  const [selectedProof, setSelectedProof] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  // Reset limit saat filter berubah
  useEffect(() => {
    setVisibleCount(5);
  }, [filter]);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://127.0.0.1:8000/api/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error("Gagal memuat riwayat:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter Data
  const filteredOrders = orders.filter((order) => {
    if (filter === "all") return true;
    return order.status === filter;
  });

  // Tampilkan data sesuai limit visibleCount
  const displayedOrders = filteredOrders.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 5);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
            <CheckCircle2 size={14} /> Berhasil
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-600 border border-orange-100">
            <Clock size={14} /> Menunggu
          </span>
        );
      case "rejected":
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100">
            <XCircle size={14} /> Dibatalkan
          </span>
        );
      default:
        return <span className="text-slate-500 font-bold uppercase text-xs">{status}</span>;
    }
  };

  return (
    <StudentLayout title="Riwayat Transaksi">
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        
        {/* --- 1. HEADER & FILTER --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
           <div>
              <h2 className="text-lg font-bold text-slate-800">Daftar Tagihan & Pembayaran</h2>
              <p className="text-sm text-slate-500">Pantau status pembayaran kelasmu di sini.</p>
           </div>
           
           <div className="flex gap-2 bg-slate-50 p-1.5 rounded-xl overflow-x-auto w-full md:w-auto">
              {["all", "pending", "paid", "rejected"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all whitespace-nowrap ${
                    filter === f 
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200" 
                    : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {f === "all" ? "Semua" : f === "paid" ? "Berhasil" : f === "pending" ? "Menunggu" : "Gagal"}
                </button>
              ))}
           </div>
        </div>

        {/* --- 2. LIST TRANSAKSI --- */}
        {isLoading ? (
            <div className="text-center py-20">
                <p className="text-slate-400 text-sm font-medium animate-pulse">Memuat data transaksi...</p>
            </div>
        ) : displayedOrders.length > 0 ? (
            <div className="space-y-4">
                {displayedOrders.map((order) => (
                    <div 
                        key={order.id} 
                        className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
                    >
                        {/* Dekorasi Garis Status */}
                        <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                            order.status === 'paid' ? 'bg-emerald-500' : 
                            order.status === 'pending' ? 'bg-orange-500' : 'bg-red-500'
                        }`}></div>

                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pl-4">
                            
                            {/* Info Kiri */}
                            <div className="flex items-start gap-4 flex-1">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                                    order.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 
                                    order.status === 'pending' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                                }`}>
                                    <Receipt size={24} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            #{order.id.toString().padStart(6, '0')}
                                        </span>
                                        <span className="text-slate-300">•</span>
                                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                            <Calendar size={10}/> {new Date(order.created_at).toLocaleDateString("id-ID", { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                        {order.classroom?.title || "Kelas Tidak Ditemukan"}
                                    </h3>
                                    <p className="text-sm text-slate-500 mt-0.5">
                                        Pengajar: <span className="font-medium text-slate-700">{order.classroom?.teacher?.name || "-"}</span>
                                    </p>
                                </div>
                            </div>

                            {/* Info Kanan (Harga, Status & Tombol) */}
                            <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                                <div className="flex items-center gap-3">
                                    <h4 className="text-xl font-black text-slate-800 tracking-tight">
                                        {formatRupiah(order.amount)}
                                    </h4>
                                    {getStatusBadge(order.status)}
                                </div>
                                
                                <div className="flex gap-2">
                                    {/* Tombol Lihat Bukti (Hanya jika ada bukti upload) */}
                                    {order.payment_proof && (
                                        <button 
                                            onClick={() => setSelectedProof(order.payment_proof)}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition"
                                        >
                                            <Eye size={14}/> Lihat Bukti
                                        </button>
                                    )}

                                    {/* Tombol Bayar (Jika Pending) */}
                                    {order.status === 'pending' && (
                                        <a 
                                            href="/payment" 
                                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-orange-600 transition shadow-lg shadow-slate-200"
                                        >
                                            Bayar <AlertTriangle size={14} className="text-yellow-400"/>
                                        </a>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                ))}

                {/* --- 3. TOMBOL SELENGKAPNYA --- */}
                {visibleCount < filteredOrders.length && (
                    <div className="text-center pt-4">
                        <button 
                            onClick={handleLoadMore}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:text-blue-600 transition shadow-sm"
                        >
                            Lihat Selengkapnya <ChevronDown size={16} />
                        </button>
                    </div>
                )}
            </div>
        ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-slate-100 border-dashed text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                    <Receipt size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Belum ada transaksi</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                   Semua riwayat pembelian kelasmu akan muncul di sini.
                </p>
            </div>
        )}

        {/* --- MODAL POPUP BUKTI BAYAR --- */}
        {selectedProof && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedProof(null)}>
                <div className="bg-white p-2 rounded-2xl shadow-2xl max-w-lg w-full relative animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
                    <button 
                        onClick={() => setSelectedProof(null)}
                        className="absolute -top-12 right-0 md:-right-12 text-white hover:text-slate-300 transition p-2"
                    >
                        <X size={32} />
                    </button>
                    <div className="rounded-xl overflow-hidden bg-slate-100">
                        <img 
                            src={`${STORAGE_URL}${selectedProof}`} 
                            alt="Bukti Transfer" 
                            className="w-full h-auto object-contain max-h-[80vh]"
                        />
                    </div>
                    <div className="p-4 text-center">
                        <p className="text-sm font-bold text-slate-700">Bukti Pembayaran</p>
                    </div>
                </div>
            </div>
        )}

      </div>
    </StudentLayout>
  );
}