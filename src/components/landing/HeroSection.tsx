import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { EVENT_DATA } from "@/lib/constants";

interface HeroSectionProps {
  onLeadClick: () => void;
  onInscricaoClick: () => void;
}

export function HeroSection({ onLeadClick, onInscricaoClick }: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-primary/90 via-primary/80 to-accent/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom px-4 py-32 text-center">
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-white/90 text-sm">
            <Calendar className="w-4 h-4" />
            <span>{EVENT_DATA.date}</span>
          </div>

          {/* Title */}
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
            II Simpósio
            <span className="block text-white/90">TEA & TDAH</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            Um evento transformador que une famílias, profissionais e educadores 
            em busca de conhecimento, acolhimento e novas perspectivas sobre 
            Transtorno do Espectro Autista e TDAH.
          </p>

          {/* Location */}
          <div className="flex items-center justify-center gap-2 text-white/70">
            <MapPin className="w-5 h-5" />
            <span>{EVENT_DATA.location}</span>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              onClick={onInscricaoClick}
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-6 text-lg"
            >
              Quero me inscrever
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onLeadClick}
              className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg"
            >
              Quero mais informações
            </Button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
          <div className="w-1.5 h-2.5 bg-white/50 rounded-full" />
        </div>
      </div>
    </section>
  );
}