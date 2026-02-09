import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TutorCard, { Tutor } from "./TutorCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import axios from "axios";
import Reveal from "@/components/Reveal"; // Import Animasi

const PopularTutorsSection = () => {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/tutors");
        
        const rawData = Array.isArray(response.data) ? response.data : (response.data.data || []);

        const formattedData = rawData.map((item: any) => ({
          id: item.id.toString(),
          name: item.name,
          avatar: item.avatar || "https://ui-avatars.com/api/?name=" + item.name + "&background=random",
          subject: (item.subjects && item.subjects.length > 0) ? item.subjects[0] : "Umum",
          subjects: item.subjects || [],
          location: item.location || "Indonesia",
          rating: Number(item.rating), 
          reviewCount: Number(item.reviewCount),
          price: Number(item.price),
          startingPrice: Number(item.price),
          isOnline: Boolean(item.isOnline),
          isOffline: Boolean(item.isOffline),
          isPrivate: true, 
          isGroup: true,
          bio: item.bioShort || item.bio,
          bioShort: item.bioShort || "Guru profesional siap membantu.",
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
        
        {/* Header Section dengan Animasi */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <Reveal direction="right">
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                Guru Populer
                </h2>
            </Reveal>
            <Reveal direction="right" delay={0.1}>
                <p className="text-muted-foreground text-lg">
                Temukan guru terbaik dengan rating tertinggi
                </p>
            </Reveal>
          </div>
          <Reveal direction="left">
            <Link to="/search">
                <Button variant="outline" className="gap-2">
                Lihat Semua <ArrowRight className="h-4 w-4" />
                </Button>
            </Link>
          </Reveal>
        </div>

        {/* Content Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-slate-400" size={40} />
          </div>
        ) : tutors.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {tutors.slice(0, 3).map((tutor, index) => (
              // [PERBAIKAN UTAMA DI SINI]
              // className="h-full" memastikan wrapper animasi mengisi penuh tinggi grid cell
              // width="100%" memastikan lebar penuh
              <Reveal 
                key={tutor.id} 
                delay={index * 0.2} 
                width="100%" 
                className="h-full" 
              >
                  <TutorCard tutor={tutor} />
              </Reveal>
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