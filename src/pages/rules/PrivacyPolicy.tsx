import { Link } from "react-router-dom";
import { ArrowLeft, Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrivacyPolicy() {
  // Tanggal dinamis agar selalu terlihat baru
  const updatedDate = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    // UBAH BG OUTER JADI AGAK GELAP DIKIT (bg-slate-100) UNTUK KONTRAST KERTAS
    <div className="min-h-screen bg-slate-100 font-sans text-slate-600 selection:bg-blue-100 selection:text-blue-900 pb-16">
      
      {/* Header Navigation - dibuat menyatu dengan background */}
      <nav className="sticky top-0 z-50 bg-slate-100/80 backdrop-blur-md border-b border-slate-200/50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-black text-slate-900 text-xl tracking-tight">
            BimbelKu
          </Link>
          <Link to="/">
            <Button variant="ghost" size="sm" className="gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 rounded-full px-4">
              <ArrowLeft size={16} /> Kembali
            </Button>
          </Link>
        </div>
      </nav>

      {/* CONTAINER LUAR UNTUK POSISI KERTAS */}
      <div className="container mx-auto px-4 mt-10 relative z-10">
        
        {/* --- EFEK SELEMBAR KERTAS MODERN --- */}
        <main className="bg-white max-w-4xl mx-auto rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-white p-8 md:p-16 relative overflow-hidden">
          
          {/* Dekorasi Garis Atas (Opsional - Aksen Modern) */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 via-indigo-500 to-blue-600"></div>
          
          {/* Title Section (Dibuat Center agar Rapi) */}
          <div className="mb-16 text-center relative">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-6 border border-blue-100">
              <Shield size={14} /> Legal & Keamanan
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4 leading-tight">
              Kebijakan Privasi
            </h1>
            <p className="text-lg text-slate-500 font-medium">
              Terakhir diperbarui: {updatedDate}
            </p>
          </div>

          {/* Content Section (Typography dirapikan) */}
          {/* Menambahkan class prose-headings, prose-p, dll untuk kontrol lebih detail */}
          <div className="prose prose-lg max-w-none text-slate-600 
            prose-headings:font-bold prose-headings:text-slate-900 prose-headings:tracking-tight 
            prose-p:leading-relaxed prose-li:marker:text-slate-300 prose-strong:text-slate-800
            prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline">
            
            <p className="text-xl leading-relaxed text-slate-700 mb-10">
              Di <strong>BimbelKu</strong>, kepercayaan Anda adalah segalanya. Dokumen ini menjelaskan secara transparan bagaimana kami mengumpulkan, menjaga, dan menggunakan informasi pribadi Anda.
            </p>

            {/* Highlight Box Modern */}
            <div className="my-12 p-8 bg-gradient-to-br from-slate-50 to-white rounded-[2rem] border border-slate-100 flex flex-col md:flex-row gap-6 items-start shadow-sm relative overflow-hidden">
               {/* Dekorasi background halus */}
               <div className="absolute top-0 right-0 -mt-10 -mr-10 text-slate-100 opacity-50 pointer-events-none">
                  <Lock size={120} strokeWidth={1} />
               </div>
               <div className="shrink-0 p-4 bg-white rounded-2xl shadow-md text-blue-600 ring-1 ring-slate-100 relative z-10">
                  <Lock size={28} strokeWidth={2.5} />
               </div>
               <div className="relative z-10">
                  <h3 className="text-xl font-bold text-slate-900 mb-3 !mt-0">Komitmen Keamanan Data</h3>
                  <p className="text-base text-slate-600 mb-0 leading-relaxed">
                    Kami menggunakan standar enkripsi tingkat industri (AES-256) untuk melindungi data sensitif Anda. Informasi pembayaran diproses oleh pihak ketiga bersertifikat PCI-DSS dan tidak pernah disimpan di server kami.
                  </p>
               </div>
            </div>

            <div className="space-y-12">
              <section>
                <h2 className="text-2xl flex items-center gap-3 mb-6">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">1</span>
                  Informasi yang Kami Kumpulkan
                </h2>
                <p>
                  Kami mengumpulkan informasi seminimal mungkin yang diperlukan untuk menyediakan layanan terbaik:
                </p>
                <ul className="mt-4 space-y-3">
                  <li><strong className="text-slate-900">Data Akun:</strong> Nama lengkap, alamat email, nomor telepon yang Anda berikan saat mendaftar.</li>
                  <li><strong className="text-slate-900">Data Akademis:</strong> Jenjang pendidikan, mata pelajaran yang diminati (untuk personalisasi).</li>
                  <li><strong className="text-slate-900">Data Teknis (Log):</strong> Alamat IP, jenis perangkat, dan browser untuk keperluan keamanan dan analitik sistem.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl flex items-center gap-3 mb-6">
                   <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">2</span>
                  Penggunaan Informasi
                </h2>
                <p>Data Anda digunakan semata-mata untuk:</p>
                <ul className="mt-4 space-y-3">
                   <li>Memproses pendaftaran dan menghubungkan siswa dengan pengajar.</li>
                   <li>Mengirimkan notifikasi penting terkait jadwal kelas atau pembayaran.</li>
                   <li>Meningkatkan performa website dan pengalaman pengguna melalui analisis data agregat (anonim).</li>
                   <li>Mencegah aktivitas penipuan dan menjaga keamanan komunitas BimbelKu.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl flex items-center gap-3 mb-6">
                   <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">3</span>
                  Berbagi Data dengan Pihak Ketiga
                </h2>
                <p>
                  <strong>Prinsip utama kami:</strong> Kami tidak menjual data pribadi Anda. Kami hanya membagikan data jika mutlak diperlukan untuk layanan, seperti kepada:
                </p>
                <ul className="mt-4 space-y-3">
                  <li><strong>Payment Gateway:</strong> Untuk memproses transaksi pembayaran secara aman.</li>
                  <li><strong>Otoritas Hukum:</strong> Hanya jika diwajibkan oleh perintah pengadilan atau hukum yang berlaku di Indonesia.</li>
                </ul>
              </section>
            </div>

            <div className="mt-16 pt-10 border-t border-slate-100 text-center">
               <p className="text-base text-slate-500 font-medium">
                 Memiliki pertanyaan tentang privasi data Anda? Hubungi Data Protection Officer kami di <a href="mailto:privacy@bimbelku.com" className="font-bold text-blue-600 hover:underline">privacy@bimbelku.com</a>.
               </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}