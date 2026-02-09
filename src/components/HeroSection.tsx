import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin } from "lucide-react";
import Reveal from "@/components/Reveal"; // Pastikan path import sesuai

const HeroSection = () => {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (subject) params.set("subject", subject);
    if (location) params.set("location", location);
    navigate(`/search?${params.toString()}`);
  };

  const popularSubjects = [
    "Matematika",
    "Bahasa Inggris",
    "Fisika",
    "Kimia",
    "Bahasa Indonesia",
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-coral-dark py-20 md:py-32">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 h-64 w-64 rounded-full bg-background blur-3xl" />
        <div className="absolute bottom-20 right-10 h-80 w-80 rounded-full bg-background blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
          
          {/* Badge */}
          <Reveal delay={0.1}>
            <div className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                <span className="text-primary-foreground text-sm font-medium">
                🎓 10,000+ Guru Terverifikasi
                </span>
            </div>
          </Reveal>

          {/* Headline */}
          <Reveal delay={0.2}>
            <h1 className="text-4xl md:text-6xl font-extrabold text-primary-foreground mb-6 leading-tight">
                Temukan Guru Privat
                <br />
                <span className="text-primary-foreground/90">Terbaik di Sekitarmu</span>
            </h1>
          </Reveal>

          {/* Subheadline */}
          <Reveal delay={0.3}>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto">
                Belajar online atau offline, privat atau grup. Temukan guru yang sesuai dengan kebutuhan dan jadwalmu.
            </p>
          </Reveal>

          {/* Search Form */}
          <Reveal delay={0.4} width="100%">
            <form 
                onSubmit={handleSearch}
                className="bg-card rounded-2xl p-4 shadow-xl max-w-3xl mx-auto"
            >
                <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                    type="text"
                    placeholder="Cari Mata pelajaran"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="pl-12 h-14 text-base border-0 bg-muted/50"
                    />
                </div>
                <div className="md:w-64 relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                    type="text"
                    placeholder="Lokasi (kota)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="pl-12 h-14 text-base border-0 bg-muted/50"
                    />
                </div>
                <Button type="submit" size="xl" className="md:w-auto">
                    Cari Guru
                </Button>
                </div>
            </form>
          </Reveal>

          {/* Popular Subjects */}
          <div className="mt-8">
            <Reveal delay={0.5}>
                <p className="text-primary-foreground/60 text-sm mb-3">Populer:</p>
            </Reveal>
            
            <div className="flex flex-wrap justify-center gap-2">
              {popularSubjects.map((subj, index) => (
                <Reveal key={subj} delay={0.6 + (index * 0.1)} direction="up">
                    <button
                    onClick={() => navigate(`/search?subject=${encodeURIComponent(subj)}`)}
                    className="px-4 py-2 rounded-full bg-primary-foreground/10 text-primary-foreground text-sm font-medium hover:bg-primary-foreground/20 transition-colors backdrop-blur-sm"
                    >
                    {subj}
                    </button>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Wave decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            className="fill-background"
          />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;