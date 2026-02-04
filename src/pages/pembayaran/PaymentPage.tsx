import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar"; 
import Footer from "../../components/Footer";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { 
  CheckCircle2, ArrowLeft, AlertCircle, 
  FileText, QrCode, ChevronRight, 
  Home, Copy, CreditCard, XCircle, Timer,
  Loader2, ShieldCheck, Search, Zap,
  Lock, RefreshCw, BookOpen
} from "lucide-react";
import PaymentUploadModal from "../../components/PaymentUploadModal";
import axios from "axios"; 

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // --- 1. CONFIG & DATA ---
  const [adminPaymentData, setAdminPaymentData] = useState<any>(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  // Ambil Data Order
  const [orderData] = useState(() => {
    if (location.state) return location.state;
    return {
      tutorName: "-", subject: "-", type: "-", price: 0, date: "-", 
      orderId: "ERR", createdAt: new Date().toISOString()
    };
  });
  const totalAmount = orderData.price;

  // --- 2. STATE FLOW UI ---
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'waiting' | 'success'>('pending');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0); 
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);

  // --- 3. INITIAL CHECK (Saat Halaman Dibuka) ---
  useEffect(() => {
    const initPage = async () => {
      const token = localStorage.getItem("token");
      
      try {
        // A. Load Settings
        const settingsRes = await axios.get("http://127.0.0.1:8000/api/payment-settings", {
           headers: { Authorization: `Bearer ${token}` }
        });
        setAdminPaymentData(settingsRes.data);

        // B. Cek Status Order Terkini
        if (orderData.orderId !== "ERR") {
            try {
                const statusRes = await axios.get(`http://127.0.0.1:8000/api/student/orders/${orderData.orderId}/status`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                const { status, has_proof } = statusRes.data;

                // LOGIKA PENENTU TAMPILAN
                if (['paid', 'success', 'approved'].includes(status)) {
                    setPaymentStatus('success');
                } 
                else if (status === 'pending' && has_proof) {
                    // Status masih pending TAPI sudah ada bukti -> Tampilan Waiting (Loading)
                    setPaymentStatus('waiting');
                }
                else {
                    // Status pending dan belum ada bukti -> Tampilan Form Bayar
                    setPaymentStatus('pending');
                }

            } catch (err) {
                console.log("Order baru atau tidak ditemukan");
            }
        }
      } catch (error) {
        console.error("Gagal inisialisasi", error);
      } finally {
        setIsLoadingSettings(false);
        setIsCheckingStatus(false);
      }
    };

    initPage();
  }, [orderData.orderId]);

  // --- 4. LOGIC POLLING (Cek Status Berkala) ---
  useEffect(() => {
    let interval: NodeJS.Timeout;

    // Hanya polling jika sedang menunggu admin (waiting)
    if (paymentStatus === 'waiting') {
      interval = setInterval(async () => {
        try {
          const token = localStorage.getItem("token");
          const res = await axios.get(`http://127.0.0.1:8000/api/student/orders/${orderData.orderId}/status`, {
             headers: { Authorization: `Bearer ${token}` }
          });
          
          // Jika admin sudah approve (status jadi paid)
          if (['paid', 'success'].includes(res.data.status)) {
            setPaymentStatus('success');
            clearInterval(interval);
          }
        } catch (error) {
          console.error("Polling error:", error);
        }
      }, 3000); // Cek tiap 3 detik
    }

    return () => clearInterval(interval);
  }, [paymentStatus, orderData.orderId]);


  // --- 5. LOGIC TIMER ---
  useEffect(() => {
    // Jangan jalankan timer jika orderId error atau status bukan pending
    if (paymentStatus !== 'pending' || orderData.orderId === "ERR") return; 

    // Pastikan createdAt ada, jika tidak, pakai waktu sekarang sebagai fallback sementara
    const startTime = orderData.createdAt ? new Date(orderData.createdAt).getTime() : new Date().getTime();
    const deadline = startTime + (24 * 60 * 60 * 1000); 

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const diff = deadline - now;
      return diff > 0 ? Math.floor(diff / 1000) : 0;
    };

    const initialTime = calculateTimeLeft();
    setTimeLeft(initialTime);

    // Jika waktu memang sudah habis saat halaman dibuka
    if (initialTime <= 0) {
        setIsExpired(true);
        return;
    }

    const interval = setInterval(() => {
      const s = calculateTimeLeft();
      setTimeLeft(s);
      if (s <= 0) {
        setIsExpired(true);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
}, [orderData.createdAt, paymentStatus, orderData.orderId]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, '0');
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${h} : ${m} : ${sec}`;
  };

  const handleCopy = () => {
    if(adminPaymentData?.account_number) {
        navigator.clipboard.writeText(adminPaymentData.account_number);
        alert("Disalin!");
    }
  };

  // ================= RENDER UI =================

  // 1. Loading Awal
  if (isLoadingSettings || isCheckingStatus) {
      return (
        <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
            <Loader2 className="animate-spin w-12 h-12 text-orange-600"/>
            <p className="text-slate-500 font-medium animate-pulse">Memuat data transaksi...</p>
        </div>
      );
  }

  // 2. TAMPILAN MENUNGGU VERIFIKASI ADMIN (ANIMASI SCANNING)
  if (paymentStatus === 'waiting') {
    return (
      <div className="min-h-screen bg-[#0B1120] flex flex-col items-center justify-center relative overflow-hidden font-sans text-white px-4">
         
         <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>

         <div className="relative z-10 flex flex-col items-center text-center max-w-lg">
            <div className="relative w-40 h-40 mb-10">
               <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full animate-[spin_4s_linear_infinite]"></div>
               <div className="absolute inset-3 border-4 border-t-blue-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-[spin_2s_linear_infinite_reverse]"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <Search className="w-14 h-14 text-blue-400 animate-pulse" />
               </div>
               <div className="absolute top-0 left-0 w-full h-1 bg-blue-400 shadow-[0_0_20px_rgba(96,165,250,1)] animate-[scan_2.5s_ease-in-out_infinite]"></div>
            </div>

            <Badge className="bg-blue-900/50 text-blue-300 border border-blue-700/50 px-4 py-1.5 mb-6 text-sm animate-pulse">
               Status: Menunggu Konfirmasi Admin
            </Badge>

            <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4 text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-200">
              Sedang Memverifikasi...
            </h2>
            
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              Bukti pembayaran Anda sudah dikirim. Sistem sedang menunggu konfirmasi dari Admin. Halaman ini akan otomatis update setelah disetujui.
            </p>

            <div className="flex flex-col gap-3 w-full max-w-xs">
                <Button 
                    variant="outline" 
                    className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white h-12 rounded-xl bg-transparent"
                    onClick={() => navigate('/student/dashboard')}
                >
                    Tunggu di Dashboard Saja
                </Button>
                <p className="text-xs text-slate-600 mt-2 flex items-center justify-center gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin"/> Auto-check setiap 3 detik...
                </p>
            </div>
         </div>
      </div>
    );
  }

  // 3. TAMPILAN SUKSES (SETELAH ADMIN VERIFIKASI)
  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4 font-sans relative overflow-hidden">
        
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-100/50 via-white to-white"></div>
        
        <Card className="w-full max-w-md p-0 rounded-[3rem] shadow-2xl border-none animate-in zoom-in-95 duration-700 z-10 overflow-hidden bg-white relative">
          
          <div className="absolute top-0 left-0 w-full h-32 bg-green-600 rounded-b-[50%] scale-x-150"></div>

          <div className="pt-16 pb-10 px-10 text-center relative z-20">
             
             <div className="relative w-28 h-28 mx-auto mb-6">
                <div className="absolute inset-0 bg-white rounded-full shadow-xl flex items-center justify-center animate-[bounce_1s_infinite]"></div>
                <div className="absolute inset-0 bg-white rounded-full shadow-xl flex items-center justify-center">
                   <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center animate-in zoom-in duration-300">
                      <CheckCircle2 className="w-14 h-14 text-white" strokeWidth={4} />
                   </div>
                </div>
                <Zap className="absolute top-0 right-0 w-8 h-8 text-yellow-400 fill-yellow-400 animate-pulse" />
                <Zap className="absolute bottom-2 left-0 w-6 h-6 text-yellow-400 fill-yellow-400 animate-pulse delay-150" />
             </div>

             <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Pembayaran Berhasil!</h2>
             <p className="text-slate-500 text-base mb-8 leading-relaxed">
               Selamat! Pembayaran Anda telah diterima. Silakan masuk ke kelas untuk memulai belajar.
             </p>

             <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 mb-8 shadow-inner">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">ID Transaksi</p>
                <p className="text-xl font-mono font-black text-slate-800 tracking-wider">{orderData.orderId}</p>
             </div>

             <Button 
                className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-black text-white font-bold text-lg shadow-xl shadow-slate-300 hover:shadow-2xl transition-all hover:-translate-y-1 active:scale-95 group" 
                onClick={() => navigate('/student/my-classes')}
             >
               <BookOpen className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform"/> Lihat Kelas Saya
             </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 4. TAMPILAN EXPIRED
  if (isExpired) {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
          <Card className="w-full max-w-md text-center p-8 rounded-[2.5rem] shadow-xl border-none animate-in zoom-in-95">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Waktu Pembayaran Habis</h2>
            <div className="space-y-3 mt-6">
              <Button className="w-full h-12 rounded-xl bg-gray-900 font-bold" onClick={() => navigate('/search')}>Cari Guru Lain</Button>
            </div>
          </Card>
        </div>
      );
  }

  // 5. TAMPILAN UTAMA (FORM PEMBAYARAN)
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <main className="py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition mb-6 font-bold text-sm"><ArrowLeft size={18} /> Batalkan</button>

          <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
            <h1 className="text-3xl font-bold text-gray-900">Pembayaran</h1>
            <div className="bg-orange-600 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center gap-4 animate-pulse">
               <div className="text-right">
                  <p className="text-[10px] uppercase font-bold opacity-80 tracking-wider">Sisa Waktu</p>
                  <p className="text-xl font-mono font-bold tracking-widest">{formatTime(timeLeft)}</p>
               </div>
               <Timer className="w-8 h-8 opacity-80" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6 h-fit">
              <Card className="rounded-[2rem] border-none shadow-sm overflow-hidden bg-white">
                <CardHeader className="bg-indigo-900 text-white p-6">
                  <div className="flex justify-between items-start">
                    <div><p className="text-indigo-200 text-xs font-bold uppercase mb-1">ID Tagihan</p><CardTitle className="text-xl">{orderData.orderId}</CardTitle></div>
                    <Badge className="bg-white/20 text-white border-none px-3">Menunggu Pembayaran</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="flex gap-4 items-start mb-8 pb-8 border-b border-gray-100">
                    <div className="p-3 bg-orange-50 rounded-xl shrink-0"><FileText className="w-8 h-8 text-orange-600" /></div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{orderData.subject}</h3>
                      <p className="text-gray-500 text-sm mb-1">Guru: <span className="font-medium text-gray-900">{orderData.tutorName}</span></p>
                      <div className="flex gap-2 mt-2"><Badge variant="outline" className="text-xs bg-gray-50">{orderData.type}</Badge></div>
                    </div>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-gray-600"><span>Harga</span><span className="font-medium">Rp {orderData.price.toLocaleString()}</span></div>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-100 mt-4">
                      <span className="font-bold text-lg text-gray-900">Total</span>
                      <span className="font-bold text-3xl text-orange-600">Rp {totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <Card className="rounded-[2rem] border-none shadow-xl sticky top-24">
                <CardContent className="p-8 text-center space-y-6">
                  <div>
                    <div className="flex items-center justify-center gap-2 mb-4 text-gray-400"><QrCode size={16} /><p className="text-xs font-bold uppercase">Scan QRIS</p></div>
                    <div className="bg-white p-4 rounded-3xl border-2 border-gray-100 inline-block shadow-sm">
                      {adminPaymentData?.qris_url ? <img src={adminPaymentData.qris_url} alt="QRIS" className="w-56 h-56 object-contain mix-blend-multiply" /> : <div className="w-56 h-56 flex items-center justify-center text-gray-300 bg-gray-50 rounded-xl">No QRIS</div>}
                    </div>
                    <p className="font-bold text-gray-900 mt-4 text-lg">{adminPaymentData?.merchant_name}</p>
                  </div>
                  
                  <div className="h-px bg-gray-100 relative"><span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-xs text-gray-400 font-bold">ATAU TRANSFER</span></div>
                  
                  <div className="bg-gray-50 p-4 rounded-2xl text-left border border-gray-100">
                     <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-white rounded-lg shadow-sm"><CreditCard className="w-5 h-5 text-indigo-600"/></div>
                        <div><p className="text-xs text-gray-500 font-bold">{adminPaymentData?.bank_name}</p><p className="text-xs text-gray-400">{adminPaymentData?.account_name}</p></div>
                     </div>
                     <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-200">
                        <span className="font-mono font-bold text-lg text-gray-800 tracking-wider">{adminPaymentData?.account_number}</span>
                        <button onClick={handleCopy} className="text-indigo-600 hover:text-indigo-800 p-1"><Copy size={18}/></button>
                     </div>
                  </div>

                  <div className="pt-2">
                    <Button className="w-full h-14 rounded-xl text-base font-bold bg-green-600 hover:bg-green-700 shadow-lg" onClick={() => setIsModalOpen(true)}>
                      Upload Bukti Pembayaran <ChevronRight className="ml-1 w-5 h-5"/>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      
      {/* Modal Upload */}
      <PaymentUploadModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => {
            setIsModalOpen(false);
            // Setelah upload, set status waiting agar UI berubah jadi loading
            setPaymentStatus('waiting'); 
        }}
        orderId={orderData.orderId} 
      />
    </div>
  );
}