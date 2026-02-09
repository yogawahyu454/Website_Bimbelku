import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { 
  User, Mail, Lock, Briefcase, Building2, BookOpen, Linkedin,
  Eye, EyeOff, ArrowRight, Upload, FileText, X, Wifi, ChevronDown, MapPin, Map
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
    school_name: "", 
    grade: "",
    class_name: "",
    // [BARU] Data Alamat Murid
    address: "",
    maps_link: "",
    // Data Guru
    expertise: "",
    linkedin: "",
    teaching_method: ""
  });

  const getClassOptions = (grade: string) => {
    switch (grade) {
      case "SD": return ["1", "2", "3", "4", "5", "6"];
      case "SMP": return ["7", "8", "9"];
      case "SMA":
      case "SMK": return ["10", "11", "12"];
      case "Kuliah": return Array.from({ length: 14 }, (_, i) => `Semester ${i + 1}`);
      default: return [];
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === "grade") {
        return { ...prev, grade: value, class_name: "" };
      }
      return { ...prev, [name]: value };
    });
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("email", formData.email);
      payload.append("password", formData.password);
      payload.append("role", activeTab); 

      if (activeTab === "student") {
        payload.append("school_name", formData.school_name); 
        payload.append("grade", formData.grade);
        payload.append("class_name", formData.class_name);
        // [BARU] Kirim Alamat
        payload.append("address", formData.address);
        payload.append("maps_link", formData.maps_link);
      } else {
        payload.append("expertise", formData.expertise);
        payload.append("linkedin", formData.linkedin);
        payload.append("teaching_method", formData.teaching_method);
        if (cvFile) payload.append("cv_file", cvFile);
      }

      await axios.post(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/register`, payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("Registrasi Berhasil!", {
        description: "Silakan login untuk melanjutkan.",
      });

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
    <div className="min-h-screen flex items-center justify-center p-4 bg-orange-50/50 relative overflow-hidden font-sans">
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-200/40 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-red-200/40 rounded-full blur-3xl" />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 backdrop-blur-sm p-8 sm:p-10 animate-in fade-in zoom-in-95 duration-500 max-h-[90vh] overflow-y-auto custom-scrollbar">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-orange-100 shadow-sm mb-4 overflow-hidden">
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

          {/* === BAGIAN KHUSUS MURID (UPDATED) === */}
          {activeTab === "student" && (
            <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Building2 className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                </div>
                <input
                  name="school_name"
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
                    value={formData.grade}
                    onChange={handleChange}
                    className="block w-full pl-3 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium appearance-none cursor-pointer hover:bg-gray-100"
                  >
                    <option value="" disabled>Jenjang</option>
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                    <option value="SMK">SMK</option>
                    <option value="Kuliah">Kuliah</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <ChevronDown size={16} />
                  </div>
                </div>

                <div className="relative">
                  <select
                    name="class_name"
                    value={formData.class_name}
                    onChange={handleChange}
                    disabled={!formData.grade}
                    className={`block w-full pl-3 pr-8 py-3 border border-gray-200 rounded-xl text-gray-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium appearance-none cursor-pointer ${
                      !formData.grade ? "bg-gray-100 cursor-not-allowed opacity-60" : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <option value="" disabled>
                      {!formData.grade ? "Pilih Jenjang Dulu" : "Pilih Kelas"}
                    </option>
                    {getClassOptions(formData.grade).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              {/* [BARU] Input Alamat Lengkap & Maps */}
              <div className="space-y-4 pt-2 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Alamat Rumah</p>
                  
                  <div className="relative group">
                    <div className="absolute top-3 left-0 pl-4 flex items-start pointer-events-none">
                        <MapPin className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                    </div>
                    <textarea
                        name="address"
                        onChange={handleChange}
                        className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium min-h-[80px]"
                        placeholder="Alamat Lengkap (Jalan, No Rumah, RT/RW, Kecamatan)"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Map className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                    </div>
                    <input
                        name="maps_link"
                        type="url"
                        onChange={handleChange}
                        className="block w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm font-medium"
                        placeholder="Link Google Maps (Opsional)"
                    />
                  </div>
              </div>
            </div>
          )}

          {/* === BAGIAN KHUSUS GURU === */}
          {activeTab === "teacher" && (
            <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in duration-300">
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
            </div>
          )}

          <div className="flex items-center pt-2">
            <input id="terms" type="checkbox" required className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500 cursor-pointer" />
            <label htmlFor="terms" className="ml-2 block text-xs text-gray-500">
              Saya setuju dengan <a href="/privacy" className="text-orange-600 font-medium hover:underline">Syarat & Ketentuan</a> BimbelKu
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full relative flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 shadow-lg shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5"
          >
            {isLoading ? "Memproses..." : <><span className="mr-2">Daftar Sekarang</span> <ArrowRight size={18} /></>}
          </button>
        </form>
      </div>
    </div>
  );
}