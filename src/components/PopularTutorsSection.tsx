import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TutorCard, { Tutor } from "./TutorCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import axios from "axios";

const PopularTutorsSection = () => {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        // Panggil Endpoint Public (Tanpa Token)
        const response = await axios.get("http://127.0.0.1:8000/api/tutors");
        
        // Mapping data dari Backend ke format Frontend (Tutor Interface)
        const formattedData = response.data.map((item: any) => ({
          id: item.id.toString(),
          name: item.name,
          // Gunakan placeholder jika avatar null
          avatar: item.avatar || "https://ui-avatars.com/api/?name=" + item.name + "&background=random",
          // Ambil mapel pertama sebagai mapel utama
          subject: item.subjects.length > 0 ? item.subjects[0] : "Umum",
          subjects: item.subjects,
          location: item.location,
          rating: item.rating,
          reviewCount: item.reviewCount,
          // Backend kirim 'startingPrice', Frontend butuh 'price'
          price: item.startingPrice,
          isOnline: item.isOnline,
          isOffline: item.isOffline,
          isPrivate: item.isPrivate,
          isGroup: item.isGroup,
          bio: item.bioShort,
          experience: "3+ Tahun", // Default jika belum ada di API Public list
        }));

        setTutors(formattedData);
      } catch (error) {
        console.error("Gagal mengambil data guru:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTutors();
  }, []);

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Guru Populer
            </h2>
            <p className="text-muted-foreground text-lg">
              Temukan guru terbaik dengan rating tertinggi
            </p>
          </div>
          <Link to="/search">
            <Button variant="outline" className="gap-2">
              Lihat Semua <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-slate-400" size={40} />
          </div>
        ) : tutors.length > 0 ? (
          // Tampilkan maksimal 3 guru saja agar layout rapi
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {tutors.slice(0, 3).map((tutor) => (
              <TutorCard key={tutor.id} tutor={tutor} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed">
            <p className="text-slate-500">Belum ada guru yang terdaftar.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default PopularTutorsSection;