import { useNavigate } from "react-router-dom";
import Reveal from "@/components/Reveal"; // Import Reveal

const subjects = [
  { name: "Matematika", icon: "📐", count: 1250 },
  { name: "Bahasa Inggris", icon: "🇬🇧", count: 980 },
  { name: "Fisika", icon: "⚡", count: 750 },
  { name: "Kimia", icon: "🧪", count: 620 },
  { name: "Biologi", icon: "🧬", count: 540 },
  { name: "Bahasa Indonesia", icon: "🇮🇩", count: 480 },
  { name: "Ekonomi", icon: "📊", count: 320 },
  { name: "Komputer", icon: "💻", count: 410 },
];

const SubjectsSection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 flex flex-col items-center">
          <Reveal>
             <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Mata Pelajaran Populer
             </h2>
          </Reveal>
          <Reveal delay={0.2}>
             <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Temukan guru untuk berbagai mata pelajaran yang kamu butuhkan
             </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {subjects.map((subject, index) => (
            <Reveal 
                key={subject.name} 
                delay={index * 0.1} // Staggered delay (0.1s per item)
                direction="up" 
                width="100%"
            >
                <button
                onClick={() => navigate(`/search?subject=${encodeURIComponent(subject.name)}`)}
                className="w-full p-6 rounded-2xl bg-card border border-border hover:border-primary hover:shadow-card-hover transition-all duration-300 text-left group"
                >
                <span className="text-4xl mb-4 block group-hover:scale-110 transition-transform duration-300">{subject.icon}</span>
                <h3 className="font-bold text-foreground group-hover:text-primary transition-colors mb-1">
                    {subject.name}
                </h3>
                <p className="text-muted-foreground text-sm">
                    {subject.count.toLocaleString('id-ID')} guru
                </p>
                </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SubjectsSection;