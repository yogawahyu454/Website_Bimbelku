import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, CheckCircle, ChevronLeft } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulasi proses pengiriman email
    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-orange-50/50 relative overflow-hidden">
      
      {/* Dekorasi Background */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-red-200/40 rounded-full blur-3xl" />

      {/* Main Card */}
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 backdrop-blur-sm p-8 sm:p-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Header Logo */}
        <div className="text-center mb-6">
           <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-orange-100 shadow-sm mb-4 overflow-hidden">
            <img 
              src="/logo-bimbel.jpg" 
              alt="Logo Bimbel" 
              className="w-full h-full object-contain p-1"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.classList.add('bg-orange-100');
                e.currentTarget.parentElement!.innerHTML = '<span class="text-2xl">🎓</span>';
              }}
            />
          </div>
        </div>

        {!isSubmitted ? (
          // --- TAMPILAN 1: FORM INPUT ---
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                Lupa Password?
              </h2>
              <p className="text-sm text-gray-500 mt-2 px-4">
                Jangan khawatir. Masukkan email yang terdaftar dan kami akan mengirimkan link reset password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                  placeholder="Masukkan Email Anda"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full relative flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 shadow-lg shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Mengirim...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    Kirim Link Reset <ArrowRight size={18} />
                  </div>
                )}
              </button>
            </form>
            
            <div className="mt-8 text-center">
              <Link to="/login" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-orange-600 transition-colors">
                <ChevronLeft size={16} className="mr-1" /> Kembali ke Login
              </Link>
            </div>
          </div>
        ) : (
          // --- TAMPILAN 2: SUKSES TERKIRIM ---
          <div className="text-center animate-in zoom-in-95 duration-500">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">
              Cek Email Anda
            </h2>
            <p className="text-sm text-gray-500 mb-8 px-2">
              Kami telah mengirimkan instruksi reset password ke <strong>{email}</strong>. Jika tidak masuk, cek folder spam.
            </p>
            
            <div className="space-y-4">
              <Link 
                to="/login"
                className="block w-full py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-500/20 transition-all"
              >
                Kembali ke Login
              </Link>
              
              <button 
                onClick={() => setIsSubmitted(false)}
                className="block w-full py-3 px-4 text-sm font-medium text-gray-500 hover:text-orange-600 transition-colors"
              >
                Kirim ulang link?
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}