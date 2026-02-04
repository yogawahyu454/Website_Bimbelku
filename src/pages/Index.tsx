import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import PopularTutorsSection from "@/components/PopularTutorsSection";
import SubjectsSection from "@/components/SubjectsSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <PopularTutorsSection />
        <SubjectsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
