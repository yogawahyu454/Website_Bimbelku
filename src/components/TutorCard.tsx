import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Monitor, CheckCircle2, Users } from "lucide-react";

// Interface fleksibel (data lama & baru)
export interface Tutor {
  id: string;
  name: string;
  title?: string;
  avatar: string;
  location: string;
  rating: number;
  reviewCount: number;
  price?: number; 
  startingPrice?: number; 
  isOnline: boolean;
  isOffline: boolean;
  // Ubah jadi opsional (?) agar tidak error jika Backend belum mengirimnya
  isPrivate?: boolean;
  isGroup?: boolean;
  bioShort?: string; 
  bio?: string;      
  subjects: string[];
  subject?: string;  
}

interface TutorCardProps {
  tutor: Tutor;
}

const TutorCard = ({ tutor }: TutorCardProps) => {
  const navigate = useNavigate();

  // Logic Fallback
  const displayPrice = tutor.startingPrice || tutor.price || 0;
  const displayBio = tutor.bioShort || tutor.bio || "Deskripsi guru belum tersedia.";
  const displayTitle = tutor.title || tutor.subject || "Guru Profesional";
  
  // [FIX] Hapus fallback "Online". Kalau kosong, pakai "Seluruh Indonesia" (sesuai backend)
  const displayLocation = tutor.location || "Seluruh Indonesia"; 

  return (
    <Card 
      // [FIX] Tambahkan 'h-full' dan 'flex flex-col' agar kartu mengisi tinggi grid
      className="h-full flex flex-col overflow-hidden cursor-pointer group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-gray-200 rounded-[1.5rem]"
      onClick={() => navigate(`/tutor/${tutor.id}`)} 
    >
      {/* [FIX] Tambahkan 'h-full' di sini juga agar konten di dalam stretch */}
      <div className="flex flex-col sm:flex-row gap-4 p-4 h-full">
        
        {/* FOTO */}
        {/* [FIX] 'h-48 sm:h-auto' memastikan gambar mengikuti tinggi kartu di mode desktop */}
        <div className="sm:w-40 h-48 sm:h-auto shrink-0 relative overflow-hidden rounded-2xl bg-gray-100">
          <img
            src={tutor.avatar || "https://via.placeholder.com/150"}
            alt={tutor.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          
          {/* --- BADGE STATUS ONLINE / OFFLINE --- */}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5 items-start">
            {tutor.isOnline && (
              <Badge variant="secondary" className="bg-white/95 backdrop-blur-md text-blue-600 text-[9px] font-black shadow-sm hover:bg-white border-none tracking-wide px-2 py-0.5">
                <Monitor className="h-3 w-3 mr-1" /> ONLINE
              </Badge>
            )}
            {tutor.isOffline && (
              <Badge variant="secondary" className="bg-white/95 backdrop-blur-md text-emerald-600 text-[9px] font-black shadow-sm hover:bg-white border-none tracking-wide px-2 py-0.5">
                <Users className="h-3 w-3 mr-1" /> OFFLINE
              </Badge>
            )}
          </div>
        </div>

        {/* KONTEN */}
        {/* [FIX] 'justify-between' akan mendorong harga ke bawah agar sejajar */}
        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <div className="flex justify-between items-start mb-1">
              <div>
                <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                  {tutor.name}
                  <CheckCircle2 className="h-4 w-4 text-blue-500 fill-blue-50" />
                </h3>
                <p className="text-orange-600 font-bold text-xs uppercase tracking-wide">
                  {displayTitle}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-xs text-foreground">{tutor.rating}</span>
                <span className="text-muted-foreground text-[10px]">({tutor.reviewCount})</span>
              </div>
            </div>

            {/* LOKASI (Pasti muncul SURAKARTA kalau data ada) */}
            <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-medium uppercase tracking-wider mb-3">
              <MapPin className="h-3.5 w-3.5" />
              <span>{displayLocation}</span>
            </div>

            <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed">
              {displayBio}
            </p>

            <div className="flex flex-wrap gap-1.5 mb-2">
              {(tutor.subjects || []).slice(0, 3).map((subject, index) => (
                <Badge 
                  key={index} 
                  variant="outline" 
                  className="text-[10px] bg-gray-50 text-gray-600 border-gray-200 px-2 py-0.5 hover:bg-gray-100 font-medium"
                >
                  {subject}
                </Badge>
              ))}
              {(tutor.subjects || []).length > 3 && (
                <span className="text-[10px] text-muted-foreground self-center font-medium">
                  +{tutor.subjects.length - 3} lainnya
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-2">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">Mulai dari</p>
              <div className="flex items-end gap-1">
                <span className="text-lg font-bold text-foreground">
                  Rp {displayPrice.toLocaleString('id-ID')}
                </span>
                <span className="text-muted-foreground text-xs mb-1">/sesi</span>
              </div>
            </div>
            
            <span className="text-xs font-bold text-primary underline underline-offset-4 group-hover:text-primary/80">
              Lihat Profil
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default TutorCard;