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
  Lock, RefreshCw, BookOpen, Wallet
} from "lucide-react";
import PaymentUploadModal from "../../components/PaymentUploadModal";
import axios from "axios"; 

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // ==========================================
  // BAGIAN LOGIC (TIDAK DIUBAH SAMA SEKALI)
  // ==========================================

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
                    setPaymentStatus('waiting');
                }
                else {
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
          
          if (['paid', 'success'].includes(res.data.status)) {
            setPaymentStatus('success');
            clearInterval(interval);
          }
        } catch (error) {
          console.error("Polling error:", error);
        }
      }, 3000); 
    }

    return () => clearInterval(interval);
  }, [paymentStatus, orderData.orderId]);


  // --- 5. LOGIC TIMER ---
  useEffect(() => {
    if (paymentStatus !== 'pending' || orderData.orderId === "ERR") return; 

    const startTime = orderData.createdAt ? new Date(orderData.createdAt).getTime() : new Date().getTime();
    const deadline = startTime + (24 * 60 * 60 * 1000); 

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const diff = deadline - now;
      return diff > 0 ? Math.floor(diff / 1000) : 0;
    };

    const initialTime = calculateTimeLeft();
    setTimeLeft(initialTime);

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
        // Bisa tambah toast disini jika mau, tapi alert simple juga oke
        // alert("Disalin!"); 
    }
  };

  // ==========================================
  // BAGIAN UI / TAMPILAN (REDESIGNED MODERN)
  // ==========================================

  // 1. Loading Awal
  if (isLoadingSettings || isCheckingStatus) {
      return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50 via-white to-orange-50 opacity-50"></div>
            <div className="relative z-10 flex flex-col items-center gap-6">
               <div className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center animate-pulse">
                   <Loader2 className="animate-spin w-10 h-10 text-indigo-600"/>
               </div>
               <p className="text-slate-500 font-bold text-lg tracking-wide animate-pulse">Memuat Transaksi...</p>
            </div>
        </div>
      );
  }

  // 2. TAMPILAN MENUNGGU VERIFIKASI (Scanning Animation)
  if (paymentStatus === 'waiting') {
    return (
      <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center relative overflow-hidden font-sans text-white px-4 selection:bg-indigo-500/30">
         
         <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] animate-pulse"></div>

         <div className="relative z-10 flex flex-col items-center text-center max-w-lg w-full">
            <div className="relative w-48 h-48 mb-10">
               <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full animate-[spin_4s_linear_infinite]"></div>
               <div className="absolute inset-4 border-4 border-t-indigo-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-[spin_2s_linear_infinite_reverse]"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-indigo-950/50 p-6 rounded-full backdrop-blur-sm border border-indigo-500/20">
                     <Search className="w-10 h-10 text-indigo-400 animate-pulse" />
                  </div>
               </div>
               <div className="absolute top-0 left-0 w-full h-1 bg-indigo-400 shadow-[0_0_30px_rgba(129,140,248,0.8)] animate-[scan_2.5s_ease-in-out_infinite] rounded-full"></div>
            </div>

            <Badge className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-4 py-2 mb-6 text-sm font-bold tracking-wide animate-in fade-in zoom-in duration-500">
               STATUS: MENUNGGU KONFIRMASI
            </Badge>

            <h2 className="text-3xl md:text-5xl font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400">
              Verifikasi Pembayaran
            </h2>
            
            <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-md">
              Sistem kami sedang mengecek bukti transfer Anda secara otomatis. Halaman ini akan berubah setelah pembayaran dikonfirmasi.
            </p>

            <div className="flex flex-col gap-4 w-full max-w-xs">
                <Button 
                    variant="outline" 
                    className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white h-14 rounded-2xl bg-transparent font-bold text-base transition-all"
                    onClick={() => navigate('/student/dashboard')}
                >
                    Kembali ke Dashboard
                </Button>
                <div className="flex items-center justify-center gap-2 text-xs text-indigo-400 font-medium py-2 bg-indigo-950/30 rounded-full border border-indigo-900/50">
                    <RefreshCw className="w-3 h-3 animate-spin"/> Pengecekan otomatis aktif...
                </div>
            </div>
         </div>
      </div>
    );
  }

  // 3. TAMPILAN SUKSES
  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans relative overflow-hidden">
        
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-100/50 via-slate-50 to-slate-50"></div>
        
        <Card className="w-full max-w-md p-0 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-none animate-in zoom-in-95 duration-700 z-10 overflow-hidden bg-white relative">
          
          <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-br from-green-500 to-emerald-600 rounded-b-[40%] scale-x-125"></div>

          <div className="pt-20 pb-10 px-10 text-center relative z-20">
             
             <div className="relative w-32 h-32 mx-auto mb-8">
                <div className="absolute inset-0 bg-white rounded-full shadow-2xl flex items-center justify-center animate-[bounce_1s_infinite]"></div>
                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center border-4 border-green-50">
                   <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-inner">
                      <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={4} />
                   </div>
                </div>
                <Zap className="absolute top-0 right-2 w-8 h-8 text-yellow-400 fill-yellow-400 animate-pulse drop-shadow-md" />
                <Zap className="absolute bottom-4 left-0 w-6 h-6 text-yellow-400 fill-yellow-400 animate-pulse delay-150 drop-shadow-md" />
             </div>

             <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Pembayaran Sukses!</h2>
             <p className="text-slate-500 text-base mb-8 leading-relaxed font-medium">
               Terima kasih! Transaksi Anda telah berhasil diverifikasi. Anda sudah bisa memulai kelas sekarang.
             </p>

             <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 mb-8 shadow-inner">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">ID Transaksi</p>
                <p className="text-xl font-mono font-black text-slate-800 tracking-wider">{orderData.orderId}</p>
             </div>

             <Button 
                className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-black text-white font-bold text-lg shadow-xl shadow-slate-300 hover:shadow-2xl transition-all hover:-translate-y-1 active:scale-95 group" 
                onClick={() => navigate('/student/my-classes')}
             >
               <BookOpen className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform"/> Mulai Belajar
             </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 4. TAMPILAN EXPIRED
  if (isExpired) {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
          <Card className="w-full max-w-md text-center p-10 rounded-[2.5rem] shadow-2xl border-none animate-in zoom-in-95 bg-white">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-red-100">
              <XCircle className="w-12 h-12 text-red-500" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Waktu Habis</h2>
            <p className="text-slate-500 mb-8 font-medium">
               Maaf, batas waktu pembayaran untuk pesanan ini telah berakhir. Silakan buat pesanan baru.
            </p>
            <Button className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 font-bold text-lg shadow-lg" onClick={() => navigate('/search')}>
                Cari Guru Lain
            </Button>
          </Card>
        </div>
      );
  }

  // 5. TAMPILAN UTAMA (FORM PEMBAYARAN) - MODERN STYLE
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <Navbar />
      
      <main className="py-8 md:py-12 relative">
        {/* Dekorasi Background */}
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50/50 to-transparent pointer-events-none"></div>

        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          
          {/* Header Navigasi */}
          <div className="flex items-center justify-between mb-8">
             <button onClick={() => navigate(-1)} className="group flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-all font-bold text-sm bg-white px-4 py-2 rounded-xl shadow-sm hover:shadow-md border border-slate-100">
                <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Batalkan
             </button>
             <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                <ShieldCheck size={14}/> Pembayaran Aman & Terenkripsi
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* === KOLOM KIRI (DETAIL ORDER) === */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Judul Halaman Mobile */}
              <div className="lg:hidden mb-4">
                 <h1 className="text-3xl font-black text-slate-900 tracking-tight">Selesaikan <br/>Pembayaran</h1>
              </div>

              <Card className="rounded-[2.5rem] border-none shadow-[0_20px_40px_rgba(0,0,0,0.04)] overflow-hidden bg-white/80 backdrop-blur-xl">
                {/* Header Card Gradient */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                   
                   <div className="flex justify-between items-start relative z-10">
                      <div>
                         <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">ID Tagihan</p>
                         <div className="flex items-center gap-3">
                            <span className="text-2xl font-mono font-white tracking-wider">{orderData.orderId}</span>
                            <button onClick={() => {navigator.clipboard.writeText(orderData.orderId); alert("ID Disalin")}} className="text-slate-400 hover:text-white transition"><Copy size={16}/></button>
                         </div>
                      </div>
                      <Badge className="bg-orange-500 text-white border-none px-4 py-1.5 text-xs font-bold shadow-lg shadow-orange-500/20">
                         Menunggu Pembayaran
                      </Badge>
                   </div>
                </div>

                <CardContent className="p-8">
                  {/* Info Guru & Mapel */}
                  <div className="flex gap-5 items-start mb-8 pb-8 border-b border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
                        <FileText className="w-8 h-8 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-black text-xl text-slate-900 mb-1">{orderData.subject}</h3>
                      <p className="text-slate-500 text-sm font-medium mb-3">Guru: <span className="text-slate-900 font-bold">{orderData.tutorName}</span></p>
                      <div className="flex gap-2">
                          <Badge variant="outline" className="text-xs font-bold bg-slate-50 text-slate-600 border-slate-200 px-3 py-1 uppercase tracking-wide">
                             {orderData.type}
                          </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Rincian Harga */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-slate-500 text-sm font-medium">
                        <span>Harga Kelas</span>
                        <span className="text-slate-800">Rp {orderData.price.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-500 text-sm font-medium">
                        <span>Biaya Admin</span>
                        <span className="text-emerald-600 font-bold">Gratis</span>
                    </div>
                    
                    {/* Total */}
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex justify-between items-center mt-6">
                      <span className="font-bold text-lg text-slate-900">Total Tagihan</span>
                      <span className="font-black text-3xl text-orange-600 tracking-tight">
                         Rp {totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Instruksi Accordion (Opsional, visual enhancement) */}
              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <AlertCircle size={20}/>
                 </div>
                 <p className="text-sm text-slate-500 font-medium leading-relaxed">
                    Pastikan nominal transfer sesuai hingga 3 digit terakhir untuk mempercepat proses verifikasi otomatis.
                 </p>
              </div>
            </div>

            {/* === KOLOM KANAN (METODE PEMBAYARAN) === */}
            <div className="lg:col-span-5 space-y-6">
               
               <div className="hidden lg:block mb-4">
                 <h1 className="text-3xl font-black text-slate-900 tracking-tight">Selesaikan <br/>Pembayaran</h1>
               </div>

               {/* TIMER CARD */}
               <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-[2rem] shadow-lg shadow-orange-500/20 flex items-center justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-700"></div>
                  
                  <div className="relative z-10">
                     <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Sisa Waktu Bayar</p>
                     <p className="text-3xl font-mono font-black tracking-widest tabular-nums">{formatTime(timeLeft)}</p>
                  </div>
                  <div className="relative z-10 w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                     <Timer className="w-6 h-6 text-white animate-pulse" />
                  </div>
               </div>

               {/* PAYMENT METHODS CARD */}
               <Card className="rounded-[2.5rem] border-none shadow-[0_20px_40px_rgba(0,0,0,0.06)] bg-white sticky top-24">
                <CardContent className="p-8 text-center space-y-8">
                  
                  {/* QRIS SECTION */}
                  <div>
                    <div className="flex items-center justify-center gap-2 mb-6">
                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest border border-slate-200">
                           Scan QRIS (Instan)
                        </span>
                    </div>
                    <div className="bg-white p-4 rounded-[2rem] border-2 border-dashed border-indigo-100 inline-block shadow-sm group hover:border-indigo-300 transition-colors">
                      {adminPaymentData?.qris_url ? (
                          <div className="relative overflow-hidden rounded-xl">
                             <img src={adminPaymentData.qris_url} alt="QRIS" className="w-48 h-48 object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500" />
                          </div>
                      ) : (
                          <div className="w-48 h-48 flex items-center justify-center text-slate-300 bg-slate-50 rounded-xl font-bold">No QRIS</div>
                      )}
                    </div>
                    <p className="font-bold text-slate-900 mt-4 text-lg flex items-center justify-center gap-2">
                       {adminPaymentData?.merchant_name} <CheckCircle2 size={16} className="text-blue-500 fill-blue-50"/>
                    </p>
                  </div>
                  
                  {/* DIVIDER */}
                  <div className="relative flex items-center py-2">
                     <div className="flex-grow border-t border-slate-100"></div>
                     <span className="flex-shrink-0 mx-4 text-slate-300 text-[10px] font-bold uppercase tracking-widest bg-white px-2">Atau Transfer Manual</span>
                     <div className="flex-grow border-t border-slate-100"></div>
                  </div>
                  
                  {/* BANK TRANSFER CARD */}
                  <div className="bg-gradient-to-br from-slate-50 to-white p-5 rounded-[2rem] text-left border border-slate-200 shadow-sm relative overflow-hidden group">
                     {/* Decorative Card Effect */}
                     <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-100 rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity"></div>
                     
                     <div className="flex items-center gap-4 mb-4 relative z-10">
                        <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center border border-slate-100 text-indigo-600">
                           <Wallet className="w-6 h-6"/>
                        </div>
                        <div>
                           <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">Bank Transfer</p>
                           <p className="text-sm font-black text-slate-800">{adminPaymentData?.bank_name}</p>
                        </div>
                     </div>
                     
                     <div className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center group-hover:border-indigo-300 transition-colors relative z-10 shadow-sm">
                        <div>
                           <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">Nomor Rekening</p>
                           <span className="font-mono font-bold text-lg text-slate-800 tracking-wider">
                              {adminPaymentData?.account_number}
                           </span>
                           <p className="text-[10px] text-slate-400 font-medium mt-1 truncate max-w-[150px]">
                              a.n {adminPaymentData?.account_name}
                           </p>
                        </div>
                        <button 
                            onClick={handleCopy} 
                            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white p-2.5 rounded-xl transition-all active:scale-90"
                            title="Salin Rekening"
                        >
                            <Copy size={18}/>
                        </button>
                     </div>
                  </div>

                  {/* ACTION BUTTON */}
                  <div className="pt-2">
                    <Button 
                        className="w-full h-16 rounded-2xl text-lg font-bold bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-xl shadow-green-500/20 hover:shadow-green-500/30 transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 group" 
                        onClick={() => setIsModalOpen(true)}
                    >
                      <span>Upload Bukti Bayar</span>
                      <div className="bg-white/20 p-1.5 rounded-lg group-hover:bg-white/30 transition-colors">
                          <ChevronRight className="w-5 h-5 text-white"/>
                      </div>
                    </Button>
                    <p className="text-xs text-slate-400 font-medium mt-4">
                       Format: JPG, PNG, PDF (Maks 2MB)
                    </p>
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
            setPaymentStatus('waiting'); 
        }}
        orderId={orderData.orderId} 
      />
    </div>
  );
}