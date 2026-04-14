import { ArrowRight } from "lucide-react";

interface FinalCTASectionProps {
  onInscricaoClick: () => void;
}

export function FinalCTASection({ onInscricaoClick }: FinalCTASectionProps) {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-background" />

      <div className="container-custom relative max-w-2xl mx-auto text-center">
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-5 leading-tight">
          Participar pode ser o passo que faltava para ampliar sua visão, fortalecer sua prática e viver esse tema com mais{" "}
          <span className="gradient-text">clareza e preparo</span>
        </h2>

        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-7">
          Se este tema importa para sua vida, sua atuação ou sua família, confirme sua participação e faça parte desta edição.
        </p>

        <button
          onClick={onInscricaoClick}
          className="h-13 sm:h-14 px-8 sm:px-10 text-sm sm:text-base font-bold rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-0.5 transition-all duration-300 group inline-flex items-center cursor-pointer"
        >
          Quero participar do simpósio
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </button>

        <p className="text-muted-foreground/60 text-xs mt-3">
          Vagas limitadas • Inscrição rápida e segura
        </p>
      </div>
    </section>
  );
}
