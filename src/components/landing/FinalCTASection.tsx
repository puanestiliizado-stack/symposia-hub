import { ArrowRight } from "lucide-react";

interface FinalCTASectionProps {
  onInscricaoClick: () => void;
}

export function FinalCTASection({ onInscricaoClick }: FinalCTASectionProps) {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-background" />

      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 animate-fade-up leading-tight">
          Garanta hoje sua vaga no{" "}
          <span className="gradient-text">II Simpósio Piauiense de TEA & TDAH</span>
        </h2>

        <div className="space-y-3 text-muted-foreground text-base sm:text-lg leading-relaxed mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <p>
            Se este tema importa para sua vida, sua atuação ou sua família, não espere o melhor momento aparecer — <strong className="text-foreground">ele é agora</strong>.
          </p>
          <p>
            Aproveite o lote atual, confirme sua participação e faça parte desta edição.
          </p>
        </div>

        <button
          onClick={onInscricaoClick}
          className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg font-bold rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 group inline-flex items-center cursor-pointer animate-fade-up"
          style={{ animationDelay: "0.2s" }}
        >
          Garantir minha vaga agora
          <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </button>

        <p className="text-muted-foreground/60 text-xs sm:text-sm mt-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
          Vagas limitadas • Inscrição rápida • <span className="text-emerald-600 dark:text-emerald-400 font-bold">15% OFF no PIX esta semana</span>
        </p>
      </div>
    </section>
  );
}
