import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, MapPin, Sparkles } from "lucide-react";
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
        <div className="absolute inset-0 bg-gradient-to-b from-primary/95 via-primary/85 to-accent/75" />
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-accent/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-foreground/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />

      {/* Content */}
      <div className="relative z-10 container-custom px-6 py-40 text-center">
        <div className="max-w-4xl mx-auto space-y-10">
          {/* Badge */}
          <div 
            className="inline-flex items-center gap-3 bg-primary-foreground/10 backdrop-blur-xl px-6 py-3 rounded-full border border-primary-foreground/20 animate-fade-up"
            style={{ animationDelay: '0.1s' }}
          >
            <Sparkles className="w-4 h-4 text-primary-foreground/80" />
            <Calendar className="w-4 h-4 text-primary-foreground/80" />
            <span className="text-primary-foreground/90 text-sm font-medium tracking-wide">{EVENT_DATA.date}</span>
          </div>

          {/* Title */}
          <h1 
            className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-primary-foreground leading-tight text-shadow-soft animate-fade-up"
            style={{ animationDelay: '0.2s' }}
          >
            II Simpósio
            <span className="block text-primary-foreground/90 mt-2">TEA & TDAH</span>
          </h1>

          {/* Subtitle */}
          <p 
            className="text-lg md:text-xl lg:text-2xl text-primary-foreground/80 max-w-3xl mx-auto leading-relaxed font-light animate-fade-up"
            style={{ animationDelay: '0.3s' }}
          >
            Um evento transformador que une famílias, profissionais e educadores 
            em busca de conhecimento, acolhimento e novas perspectivas sobre 
            Transtorno do Espectro Autista e TDAH.
          </p>

          {/* Location */}
          <div 
            className="flex items-center justify-center gap-3 text-primary-foreground/70 animate-fade-up"
            style={{ animationDelay: '0.4s' }}
          >
            <div className="w-10 h-10 rounded-full bg-primary-foreground/10 flex items-center justify-center backdrop-blur-sm">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-lg font-light">{EVENT_DATA.location}</span>
          </div>

          {/* CTAs */}
          <div 
            className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-6 animate-fade-up"
            style={{ animationDelay: '0.5s' }}
          >
            <Button 
              size="lg" 
              onClick={onInscricaoClick}
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/95 font-semibold px-10 py-7 text-lg rounded-xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 btn-glow group"
            >
              Quero me inscrever
              <ArrowRight className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onLeadClick}
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 px-10 py-7 text-lg rounded-xl backdrop-blur-sm transition-all duration-500 hover:border-primary-foreground/50"
            >
              Quero mais informações
            </Button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-7 h-12 border-2 border-primary-foreground/30 rounded-full flex items-start justify-center p-2 backdrop-blur-sm">
          <div className="w-1.5 h-3 bg-primary-foreground/50 rounded-full animate-fade-in" />
        </div>
      </div>
    </section>
  );
}
