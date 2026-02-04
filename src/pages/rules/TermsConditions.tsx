import { Link } from "react-router-dom";
import { ArrowLeft, Scale, AlertCircle, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TermsConditions() {
  return (
    // UBAH BG OUTER JADI AGAK GELAP DIKIT (bg-slate-100)
    <div className="min-h-screen bg-slate-100 font-sans text-slate-600 selection:bg-indigo-100 selection:text-indigo-900 pb-16">
      
      {/* Header Navigation - menyatu dengan background */}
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
          
          {/* Dekorasi Garis Atas (Aksen Indigo) */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-400 via-purple-500 to-indigo-600"></div>

          {/* Title Section (Center & Rapi) */}
          <div className="mb-16 text-center relative">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-6 border border-indigo-100">
              <Scale size={14} /> Aturan Penggunaan
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4 leading-tight">
              Syarat & Ketentuan
            </h1>
            <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
              Harap baca ketentuan ini dengan cermat sebelum menggunakan platform BimbelKu. Ini adalah perjanjian legal antara Anda dan kami.
            </p>
          </div>

          {/* Content Section (Typography dirapikan) */}
          <div className="prose prose-lg max-w-none text-slate-600 
            prose-headings:font-bold prose-headings:text-slate-900 prose-headings:tracking-tight 
            prose-p:leading-relaxed prose-li:marker:text-slate-300 prose-strong:text-slate-800
            prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline">
            
            <p className="text-xl leading-relaxed text-slate-700 mb-10">
              Dengan mengakses atau menggunakan <strong>BimbelKu</strong>, Anda setuju untuk terikat oleh Syarat dan Ketentuan ini. Jika Anda tidak setuju dengan bagian mana pun dari syarat ini, mohon untuk tidak menggunakan layanan kami.
            </p>

            <div className="space-y-12">
              <section>
                <h2 className="text-2xl flex items-center gap-3 mb-6">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold">1</span>
                  Akun & Keanggotaan
                </h2>
                <ul className="mt-4 space-y-3 list-disc pl-2">
                  <li><strong>Usia Minimum:</strong> Anda harus berusia minimal 13 tahun (atau didampingi wali sah) untuk mendaftar.</li>
                  <li><strong>Keamanan Akun:</strong> Anda bertanggung jawab penuh untuk menjaga kerahasiaan kata sandi akun Anda. Aktivitas apa pun yang terjadi di bawah akun Anda adalah tanggung jawab Anda.</li>
                  <li><strong>Data Akurat:</strong> Anda wajib memberikan informasi yang akurat, lengkap, dan terbaru saat pendaftaran.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl flex items-center gap-3 mb-6">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold">2</span>
                  Layanan & Pembayaran
                </h2>
                <p>
                  BimbelKu berfungsi sebagai platform yang menghubungkan Siswa dengan Pengajar independen.
                </p>
                
                {/* Highlight Box Modern untuk Info Penting */}
                <div className="my-8 p-6 bg-indigo-50/80 rounded-2xl border border-indigo-100 flex gap-4 items-start relative overflow-hidden">
                    <div className="shrink-0 p-2 bg-white rounded-xl shadow-sm text-indigo-600 relative z-10">
                      <FileCheck size={24} />
                    </div>
                    <div className="relative z-10">
                       <h4 className="text-lg font-bold text-slate-900 !mt-0 mb-2">Kualitas & Garansi</h4>
                       <p className="text-base text-slate-700 !mb-0 leading-relaxed font-medium italic">
                         "Kami melakukan verifikasi terhadap pengajar, namun kualitas akhir pengajaran adalah tanggung jawab masing-masing pengajar. Siswa berhak mengajukan klaim jika materi/jadwal tidak sesuai kesepakatan awal."
                       </p>
                    </div>
                </div>

                <h3 className="text-xl font-bold mt-8 mb-4">Kebijakan Refund (Pengembalian Dana)</h3>
                <ul className="mt-4 space-y-3 list-disc pl-2">
                   <li>Refund hanya dapat diajukan maksimal <strong>1x24 jam</strong> setelah jadwal sesi kelas berakhir.</li>
                   <li>Refund berlaku jika pengajar tidak hadir tanpa kabar, atau terjadi kendala teknis fatal pada platform.</li>
                   <li>Biaya administrasi transaksi tidak dapat dikembalikan.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl flex items-center gap-3 mb-6">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold">3</span>
                  Larangan Penggunaan
                </h2>
                <p>Anda dilarang keras menggunakan platform ini untuk:</p>
                <ul className="mt-4 space-y-3 list-disc pl-2">
                   <li>Tindakan yang melanggar hukum yang berlaku di Indonesia.</li>
                   <li>Menyebarkan konten yang mengandung SARA, pornografi, atau ujaran kebencian.</li>
                   <li>Mencoba meretas, memanipulasi, atau mengganggu integritas sistem BimbelKu.</li>
                   <li>Melakukan transaksi pembayaran dengan pengajar di luar platform BimbelKu (tindakan ini menghanguskan jaminan keamanan kami).</li>
                </ul>
              </section>
            </div>

            <div className="mt-16 pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-center gap-4 text-center md:text-left bg-slate-50/80 p-6 rounded-2xl">
               <div className="shrink-0 p-3 bg-white rounded-full shadow-sm text-indigo-600">
                 <AlertCircle size={24} />
               </div>
               <p className="text-base text-slate-600 font-medium !mb-0">
                 Kami berhak memperbarui syarat ini sewaktu-waktu. Pertanyaan hukum dapat ditujukan ke <strong className="text-slate-900">legal@bimbelku.com</strong>.
               </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}