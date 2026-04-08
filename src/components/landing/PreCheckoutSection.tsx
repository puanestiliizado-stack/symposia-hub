import { forwardRef } from "react";
import { ArrowRight } from "lucide-react";

interface PreCheckoutSectionProps {
  onInscricaoClick: () => void;
}

export const PreCheckoutSection = forwardRef<HTMLElement, PreCheckoutSectionProps>(function PreCheckoutSection({ onInscricaoClick }, ref) {
  return (
    <section ref={ref} className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
        backgroundSize: '48px 48px'
      }} />

      <div className="container-custom relative max-w-2xl mx-auto text-center">
        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 animate-fade-up">
          Você está a um passo de garantir sua vaga
        </h2>

        <div className="space-y-3 text-primary-foreground/80 text-base sm:text-lg leading-relaxed mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <p>Se esse tema é importante para você, este é o momento de agir.</p>
          <p>
            Adiar sua inscrição pode significar perder o lote atual, pagar mais depois ou simplesmente correr o risco de não conseguir participar.
          </p>
        </div>

        <button
          onClick={onInscricaoClick}
          className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg font-bold rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 group inline-flex items-center cursor-pointer animate-fade-up"
          style={{ animationDelay: "0.2s" }}
        >
          Quero me inscrever agora
          <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </button>

        <p className="text-primary-foreground/50 text-xs sm:text-sm mt-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
          Não deixe para depois o que pode garantir hoje
        </p>
      </div>
    </section>
  );
});
