import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom"; 
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TutorCard, { Tutor } from "../components/TutorCard";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import { Search, MapPin, Filter, X, Loader2, Monitor } from "lucide-react";

// List Mapel Statis (Bisa juga dibuat dinamis jika perlu)
const subjectsList = ["Semua", "Matematika", "Bahasa Inggris", "Fisika", "Kimia", "Biologi", "Ekonomi", "Coding", "Bahasa Indonesia", "Sosiologi", "Sejarah"];

// Kategori Metode Belajar
const categoriesList = ["Semua", "Online", "Offline"];

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate(); 
  
  // State Data Guru
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State Data Lokasi (Dinamis dari Database)
  const [locationsList, setLocationsList] = useState<string[]>(["Semua"]);
  
  // State Filter
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || ""); 
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get("subject") || "Semua");
  const [selectedLocation, setSelectedLocation] = useState(searchParams.get("location") || "Semua");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "Semua");
  
  const [showFilters, setShowFilters] = useState(false);

  // 1. FETCH LOCATIONS (Sekali saat load)
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/locations");
        // Asumsi response.data adalah array object lokasi { id, name, city, ... }
        // Kita ambil kolom 'city' yang unik saja
        const cities = response.data.map((loc: any) => loc.city).filter((city: any) => city);
        
        // Buat list unik (Hapus duplikat)
        const uniqueCities = ["Semua", ...Array.from(new Set(cities))];
        
        setLocationsList(uniqueCities as string[]);
      } catch (error) {
        console.error("Gagal mengambil daftar lokasi:", error);
      }
    };

    fetchLocations();
  }, []);

  // 2. FETCH TUTORS (Realtime saat filter berubah)
  useEffect(() => {
    fetchTutors();
  }, [selectedSubject, selectedLocation, selectedCategory]); 

  const fetchTutors = async () => {
    setIsLoading(true);
    try {
      const params: any = {};
      
      // Kirim parameter filter ke backend
      if (searchQuery) params.q = searchQuery;
      if (selectedSubject !== "Semua") params.q = selectedSubject; // Fallback jika user pilih mapel tapi search kosong
      if (selectedLocation !== "Semua") params.location = selectedLocation;
      if (selectedCategory !== "Semua") params.category = selectedCategory;

      const response = await axios.get("http://127.0.0.1:8000/api/tutors", { params });
      setTutors(response.data);
    } catch (error) {
      console.error("Gagal mengambil data guru:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    fetchTutors();
  };

  const clearFilters = () => {
    setSelectedSubject("Semua");
    setSelectedLocation("Semua");
    setSelectedCategory("Semua");
    setSearchQuery("");
    // fetchTutors akan terpanggil otomatis karena useEffect dependency
  };

  const activeFiltersCount = [
    selectedSubject !== "Semua",
    selectedLocation !== "Semua",
    selectedCategory !== "Semua"
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />

      <main className="py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="mb-8 text-center md:text-left">
            <h1 className="text-3xl font-bold text-foreground mb-2">Cari Guru Terbaik</h1>
            <p className="text-muted-foreground">
              Temukan mentor privat atau grup yang sesuai dengan gaya belajarmu.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-card rounded-3xl p-5 shadow-card mb-8 sticky top-20 z-30 border border-border bg-white shadow-sm">
            <div className="flex flex-col lg:flex-row gap-4">
              
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Cari mata pelajaran atau nama guru..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-12 h-12 rounded-xl text-base"
                />
              </div>

              {/* Location Select (DINAMIS DARI DB) */}
              <div className="lg:w-56">
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="h-12 rounded-xl bg-gray-50/50 border-gray-200">
                    <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Pilih Lokasi" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {locationsList.map((loc, idx) => (
                      <SelectItem key={idx} value={loc}>{loc}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tombol Search & Filter */}
              <Button onClick={handleSearch} className="h-12 rounded-xl px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition shadow-lg shadow-indigo-200">
                 Cari
              </Button>

              <Button
                variant={showFilters ? "default" : "outline"}
                className={`gap-2 h-12 rounded-xl px-6 ${showFilters ? 'bg-gray-900 text-white' : ''}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1 bg-white/20 text-inherit hover:bg-white/30">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                <div className="flex flex-wrap gap-6 items-end">
                  
                  {/* Filter Metode Belajar (Online/Offline) */}
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-wider flex items-center gap-1">
                       <Monitor size={12}/> Metode Belajar
                    </label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="rounded-xl h-11 bg-white border-gray-200">
                        <SelectValue placeholder="Pilih metode" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoriesList.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filter Mapel */}
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-gray-500 mb-2 block uppercase tracking-wider">
                      Kategori Pelajaran
                    </label>
                    <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                      <SelectTrigger className="rounded-xl h-11 bg-white border-gray-200">
                        <SelectValue placeholder="Pilih mata pelajaran" />
                      </SelectTrigger>
                      <SelectContent>
                        {subjectsList.map((subject) => (
                          <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {activeFiltersCount > 0 && (
                    <div className="flex items-end pb-1">
                      <Button variant="ghost" onClick={clearFilters} className="gap-2 h-10 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50 font-bold text-sm">
                        <X className="h-4 w-4" /> Reset
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Results Count */}
          <div className="mb-6 px-2 flex items-center justify-between">
            {isLoading ? (
               <p className="text-gray-500 flex items-center gap-2 text-sm"><Loader2 className="animate-spin h-4 w-4"/> Sedang memuat data...</p>
            ) : (
               <p className="text-gray-600 text-sm">
                 Ditemukan <span className="font-bold text-gray-900 text-base">{tutors.length}</span> guru profesional
               </p>
            )}
          </div>

          {/* Results Grid */}
          {isLoading ? (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {[1,2,3,4].map(i => (
                    <div key={i} className="h-64 bg-gray-100 rounded-[2rem] animate-pulse"></div>
                 ))}
             </div>
          ) : tutors.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {tutors.map((tutor) => (
                <div key={tutor.id} onClick={() => navigate(`/tutor/${tutor.id}`)} className="cursor-pointer transition hover:scale-[1.01] duration-300">
                   <TutorCard tutor={tutor} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white border-2 border-dashed border-gray-200 rounded-[2rem]">
              <div className="text-6xl mb-4 opacity-30 grayscale">🔍</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Tidak ada guru ditemukan</h3>
              <p className="text-gray-500 mb-6 text-sm">Coba ubah kata kunci atau reset filter pencarian Anda.</p>
              <Button onClick={clearFilters} variant="outline" className="rounded-xl font-bold">Reset Filter</Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SearchPage;