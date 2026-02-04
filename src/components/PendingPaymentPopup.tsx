import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { X, Clock, CreditCard, Loader2, AlertTriangle, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PendingPaymentPopup() {
  const navigate = useNavigate();
  const location = useLocation(); 
  
  const [order, setOrder] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  
  // State untuk Loading & Modal Konfirmasi
  const [isCancelling, setIsCancelling] = useState(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);

  // 1. Cek Tagihan Aktif ke Backend (Dengan pengaman token)
  const checkActiveOrder = async () => {
    const token = localStorage.getItem("token");
    if (!token) return; // Jangan panggil API jika belum login

    try {
        const response = await axios.get("http://127.0.0.1:8000/api/active-order", {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data && response.data.order_id) {
            setOrder(response.data);
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }
    } catch (error: any) {
        if (error.response?.status === 401) setIsVisible(false);
    }
};

  useEffect(() => {
    checkActiveOrder();
    // Cek setiap 30 detik untuk update status terbaru dari server
    const intervalCheck = setInterval(checkActiveOrder, 30000); 
    return () => clearInterval(intervalCheck);
  }, [location.pathname]);

  // 2. Logic Timer Mundur 24 Jam
  useEffect(() => {
    if (!order || !order.created_at) return;

    const orderTime = new Date(order.created_at).getTime();
    if (isNaN(orderTime)) {
        setIsVisible(false);
        return;
    }

    const deadline = orderTime + (24 * 60 * 60 * 1000); 

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const diff = Math.floor((deadline - now) / 1000);
      
      if (diff <= 0) {
        setIsVisible(false);
        clearInterval(timer);
      } else {
        setTimeLeft(diff);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [order]);

  const formatTime = (s: number) => {
    if (isNaN(s)) return "00:00:00";
    const h = Math.floor(s / 3600).toString().padStart(2, '0');
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  const handlePayNow = () => {
    if (!order) return;
    // Data yang dikirim disesuaikan dengan kebutuhan PaymentPage
    navigate("/payment", {
      state: {
        orderId: order.order_id,      // ID Database
        invoiceId: order.order_number, // String INV-xxx
        tutorName: order.tutor_name,
        subject: order.subject,
        type: order.type,
        price: Number(order.amount),
        createdAt: order.created_at,
        date: "Segera"
      }
    });
  };

  const processCancel = async () => {
    if (!order) return;
    
    setIsCancelling(true);
    try {
        const token = localStorage.getItem("token");
        // Endpoint pembatalan di Backend
        await axios.post(`http://127.0.0.1:8000/api/orders/${order.order_id}/cancel`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        setIsVisible(false);
        setOrder(null);
        setShowConfirmCancel(false);
        toast.success("Pesanan berhasil dibatalkan.");
        
        // Jika sedang di halaman payment, tendang ke luar
        if (location.pathname === '/payment') {
            navigate("/search");
        }
    } catch (error) {
        toast.error("Gagal membatalkan pesanan.");
    } finally {
        setIsCancelling(false);
    }
  };

  // Render Guard: Jangan tampilkan widget jika...
  if (
    !isVisible || 
    !order || 
    location.pathname === '/payment' || // Sembunyikan jika sudah di halaman bayar
    location.pathname === '/login' ||   // Sembunyikan di login
    isNaN(timeLeft) || 
    timeLeft <= 0
  ) {
      return null;
  }

  return (
    <>
      {/* === WIDGET STICKY (POJOK KANAN BAWAH) === */}
      <div className="fixed bottom-6 right-6 z-[60] animate-in slide-in-from-bottom-5 fade-in duration-500">
        <div className="bg-white border border-slate-100 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-5 w-[340px] relative overflow-hidden group hover:scale-[1.02] transition-all">
          
          {/* Progress Bar Sisa Waktu */}
          <div className="absolute top-0 left-0 h-1.5 bg-indigo-600 transition-all duration-1000" 
               style={{ width: `${(timeLeft / (24*3600)) * 100}%` }} 
          />

          <div className="flex justify-between items-start mb-4">
             <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-full text-indigo-600 font-black text-xs">
                <Clock size={14} className="animate-spin-slow" />
                <span className="font-mono tracking-tighter">{formatTime(timeLeft)}</span>
             </div>
             <button onClick={() => setIsVisible(false)} className="p-1.5 hover:bg-slate-50 rounded-full text-slate-300 hover:text-slate-500 transition">
                <X size={18} />
             </button>
          </div>

          <div className="space-y-1 mb-5">
             <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} className="text-orange-400 fill-orange-400"/>
                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Tagihan Menunggu</span>
             </div>
             <h4 className="font-black text-slate-900 line-clamp-1 text-lg leading-tight">{order.subject}</h4>
             <p className="text-xs text-slate-500 font-medium">Bersama <span className="text-indigo-600 font-bold">{order.tutor_name}</span></p>
             <div className="flex items-end justify-between mt-3">
                 <p className="text-xl font-black text-slate-900 tracking-tighter">
                    Rp {new Intl.NumberFormat('id-ID').format(order.amount)}
                 </p>
                 <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{order.type}</span>
             </div>
          </div>

          <div className="flex gap-3">
             <button 
               onClick={() => setShowConfirmCancel(true)} 
               className="flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-100 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 transition-all"
             >
               Batal
             </button>
             <button 
               onClick={handlePayNow} 
               className="flex-[2] py-3 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-slate-200 hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2"
             >
               Bayar Sekarang <ChevronRight size={14}/>
             </button>
          </div>
        </div>
      </div>

      {/* === MODAL KONFIRMASI PEMBATALAN === */}
      {showConfirmCancel && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="text-center">
                 <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 text-rose-500">
                    <AlertTriangle size={40} />
                 </div>
                 <h3 className="text-2xl font-black text-slate-900 mb-2">Batalkan Pesanan?</h3>
                 <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                    Pesanan untuk kelas <strong>{order.subject}</strong> akan dihapus secara permanen. Lanjutkan?
                 </p>
                 
                 <div className="flex flex-col gap-3">
                    <Button 
                       className="w-full py-6 rounded-2xl font-black text-sm uppercase tracking-widest bg-rose-600 hover:bg-rose-700 text-white shadow-xl shadow-rose-200"
                       onClick={processCancel}
                       disabled={isCancelling}
                    >
                       {isCancelling ? <Loader2 className="animate-spin mr-2" size={18}/> : "Ya, Batalkan Pesanan"}
                    </Button>
                    <button 
                       className="w-full py-4 font-bold text-slate-400 hover:text-slate-600 transition"
                       onClick={() => setShowConfirmCancel(false)}
                       disabled={isCancelling}
                    >
                       Kembali
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </>
  );
}