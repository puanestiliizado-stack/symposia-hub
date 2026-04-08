import { Clock } from "lucide-react";
import { ArrowRight } from "lucide-react";

interface DesireSectionProps {
  onInscricaoClick: () => void;
}

export function DesireSection({ onInscricaoClick }: DesireSectionProps) {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
        backgroundSize: '48px 48px'
      }} />
      <div className="absolute top-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />

      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-6 animate-fade-up">
          <Clock className="w-5 h-5 text-amber-300" />
          <span className="text-primary-foreground/70 text-sm uppercase tracking-widest font-medium">
            Reta final
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-6 animate-fade-up leading-tight" style={{ animationDelay: "0.1s" }}>
          As inscrições estão na{" "}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
            reta final
          </span>
        </h2>

        <div className="space-y-4 text-primary-foreground/80 text-base sm:text-lg leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <p>
            Se esse tema faz parte da sua realidade, esta é a oportunidade de estar em um ambiente de aprendizado, troca e direcionamento com pessoas que vivem e estudam essa causa.
          </p>
        </div>

        <div className="mt-8 animate-fade-up" style={{ animationDelay: "0.3s" }}>
          <button
            onClick={onInscricaoClick}
            className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg font-bold rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 group inline-flex items-center cursor-pointer"
          >
            Quero garantir minha vaga
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}
