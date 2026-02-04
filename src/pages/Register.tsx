import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { 
  User, 
  Mail, 
  Lock, 
  Briefcase, 
  Building2, 
  BookOpen, 
  Linkedin,
  Eye,
  EyeOff,
  ArrowRight,
  Upload,
  FileText,
  X,
  Wifi,
  ChevronDown
} from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  
  // State UI
  const [activeTab, setActiveTab] = useState<"student" | "teacher">("student");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);

  // State Data Input
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    // Data Murid
    school_name: "", // <--- SUDAH DIPERBAIKI (Sesuai Database)
    grade: "",
    class_name: "",
    // Data Guru
    expertise: "",
    linkedin: "",
    teaching_method: ""
  });

  // Handler Perubahan Input Teks
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handler Upload File
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf") {
        setFileName(file.name);
        setCvFile(file);
      } else {
        toast.error("Format Salah", { description: "Mohon upload file PDF saja." });
        e.target.value = ""; 
      }
    }
  };

  // Handler Submit ke Laravel
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Menggunakan FormData karena ada File Upload
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("role", activeTab); // 'student' atau 'teacher'

      // Append data spesifik berdasarkan role
      if (activeTab === "student") {
        payload.append("school_name", formData.school_name); // <--- SUDAH DIPERBAIKI (Sesuai Database)
        payload.append("grade", formData.grade);
        payload.append("class_name", formData.class_name);
      } else {
        payload.append("expertise", formData.expertise);
        payload.append("linkedin", formData.linkedin);
        payload.append("teaching_method", formData.teaching_method);
        if (cvFile) {
          payload.append("cv_file", cvFile);
        }
      }

      // TEMBAK KE BACKEND
      await axios.post("http://127.0.0.1:8000/api/register", payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      // Sukses
      if (activeTab === "teacher") {
        toast.success("Pendaftaran Berhasil!", {
          description: "Akun Guru Anda sedang diverifikasi Admin (1x24 jam).",
        });
      } else {
        toast.success("Registrasi Berhasil!", {
          description: "Selamat datang! Silakan login.",
        });
      }

      navigate("/login");

    } catch (error: any) {
      console.error(error);
      const errorMsg = error.response?.data?.email?.[0] || "Gagal mendaftar. Periksa data Anda.";
      toast.error("Gagal", { description: errorMsg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Background utama dengan pattern halus
    <div className="min-h-screen flex items-center justify-center p-4 bg-orange-50/50 relative overflow-hidden font-sans">
      
      {/* Dekorasi Background Blob */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-red-200/40 rounded-full blur-3xl" />

      {/* Main Card Container */}
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 backdrop-blur-sm p-8 sm:p-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-orange-100 shadow-sm mb-4 overflow-hidden">
             {/* Ganti src dengan logo proyekmu */}
             <span className="text-3xl">🎓</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
            Buat Akun Baru
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Sudah punya akun?{" "}
            <Link to="/login" className="font-medium text-orange-600 hover:text-orange-500 hover:underline transition-all">
              Masuk disini
            </Link>
          </p>
        </div>

        {/* Tab Switcher (Floating Style) */}
        <div className="bg-gray-100/80 p-1.5 rounded-2xl flex relative mb-8">
          <div 
            className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white rounded-xl shadow-sm transition-all duration-300 ease-out ${activeTab === 'student' ? 'translate-x-0' : 'translate-x-full left-[6px]'}`}
          />
          <button
            type="button"
            onClick={() => { setActiveTab("student"); setFileName(null); }}
            className={`relative z-10 flex-1 py-2.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors duration-200 ${
              activeTab === "student" ? "text-orange-600" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <User size={16} strokeWidth={2.5} />
            Murid
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("teacher"); setFileName(null); }}
            className={`relative z-10 flex-1 py-2.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors duration-200 ${
              activeTab === "teacher" ? "text-orange-600" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Briefcase size={16} strokeWidth={2.5} />
            Guru
          </button>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* --- DATA UMUM --- */}
          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
              </div>
              <input
                name="name"
                type="text"
                required
                onChange={handleChange}
                className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                placeholder="Nama Lengkap"
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
              </div>
              <input
                name="email"
                type="email"
                required
                onChange={handleChange}
                className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                placeholder="Email Aktif"
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
              </div>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                onChange={handleChange}
                className="block w-full pl-11 pr-11 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                placeholder="Password (Min 8 Karakter)"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* === BAGIAN KHUSUS MURID === */}
          {activeTab === "student" && (
            <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Building2 className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                </div>
                <input
                  name="school_name" // <--- SUDAH DIPERBAIKI (Sesuai Database)
                  type="text"
                  onChange={handleChange}
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                  placeholder="Asal Sekolah / Kampus"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <select 
                    name="grade"
                    onChange={handleChange}
                    className="block w-full pl-3 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium appearance-none cursor-pointer hover:bg-gray-100"
                    defaultValue=""
                  >
                    <option value="" disabled>Jenjang</option>
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                    <option value="Kuliah">Kuliah</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <ChevronDown size={16} />
                  </div>
                </div>
                <input
                  name="class_name"
                  onChange={handleChange}
                  type="text"
                  className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                  placeholder="Kelas (Angka)"
                />
              </div>
            </div>
          )}

          {/* === BAGIAN KHUSUS GURU === */}
          {activeTab === "teacher" && (
            <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
              
              {/* Input Keahlian */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <BookOpen className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                </div>
                <input
                  name="expertise"
                  onChange={handleChange}
                  type="text"
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                  placeholder="Keahlian (Cth: Matematika)"
                />
              </div>

              {/* Input LinkedIn */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Linkedin className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                </div>
                <input
                  name="linkedin"
                  onChange={handleChange}
                  type="url"
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                  placeholder="Link LinkedIn (Opsional)"
                />
              </div>

              {/* Input Tipe Kelas */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Wifi className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                </div>
                <select
                  name="teaching_method"
                  onChange={handleChange}
                  className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium appearance-none cursor-pointer hover:bg-gray-100"
                  defaultValue=""
                >
                  <option value="" disabled>Pilih Metode Mengajar</option>
                  <option value="online">Online Saja (Zoom/Meet)</option>
                  <option value="offline">Offline Saja (Tatap Muka)</option>
                  <option value="hybrid">Online & Offline (Hybrid)</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <ChevronDown size={16} className="text-gray-400" />
                </div>
              </div>

              {/* Upload CV */}
              <div className="relative group">
                <input
                  type="file"
                  id="cv-upload"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label 
                  htmlFor="cv-upload"
                  className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 group-hover:border-orange-400 ${
                    fileName ? "bg-orange-50 border-orange-300" : "bg-gray-50 border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-3 text-sm text-gray-500 group-hover:text-orange-600">
                    {fileName ? (
                      <>
                        <FileText className="w-5 h-5 text-orange-600" />
                        <span className="font-medium text-orange-700 truncate max-w-[200px]">{fileName}</span>
                        <div onClick={(e) => { e.preventDefault(); setFileName(null); setCvFile(null); }} className="p-1 hover:bg-orange-200 rounded-full">
                           <X className="w-4 h-4 text-orange-600" />
                        </div>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        <span>Upload CV (PDF Maks 5MB)</span>
                      </>
                    )}
                  </div>
                </label>
              </div>

              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-xl border border-orange-100">
                <div className="mt-0.5">
                  <div className="w-4 h-4 rounded-full bg-orange-200 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-orange-700">!</span>
                  </div>
                </div>
                <p className="text-xs text-orange-800 leading-relaxed">
                  Akun Guru akan diverifikasi oleh Admin dalam 1x24 jam sebelum bisa digunakan.
                </p>
              </div>
            </div>
          )}

          {/* Checkbox Terms */}
          <div className="flex items-center pt-2">
            <input
              id="terms"
              type="checkbox"
              required
              className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500 cursor-pointer"
            />
            <label htmlFor="terms" className="ml-2 block text-xs text-gray-500">
              Saya setuju dengan <a href="/privacy" className="text-orange-600 font-medium hover:underline">Syarat & Ketentuan</a> BimbelKu
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full relative flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 shadow-lg shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Memproses...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                Daftar Sekarang <ArrowRight size={18} />
              </div>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}