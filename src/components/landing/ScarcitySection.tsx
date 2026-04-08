import { AlertTriangle, ArrowRight } from "lucide-react";

interface ScarcitySectionProps {
  onInscricaoClick: () => void;
}

const pressurePhrases = [
  "Quanto antes você garante sua vaga, melhor",
  "Quem decide hoje evita arrependimento depois",
  "Esperar pode significar ficar de fora",
  "As vagas atuais não devem durar até o último momento",
];

export function ScarcitySection({ onInscricaoClick }: ScarcitySectionProps) {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-destructive/5 via-destructive/10 to-destructive/5" />

      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-destructive/10 text-destructive px-4 py-2 rounded-full mb-6 animate-fade-up">
          <AlertTriangle className="w-4 h-4" />
          <span className="text-sm font-bold uppercase tracking-wider">Vagas limitadas</span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          Vagas limitadas para esta edição
        </h2>

        <div className="space-y-4 text-muted-foreground text-base sm:text-lg leading-relaxed mb-6 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <p className="font-semibold text-foreground">
            Este não é o tipo de evento para deixar para depois.
          </p>
          <p>
            A procura cresce à medida que a data se aproxima, e o lote atual pode encerrar sem aviso.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-5 py-2.5 rounded-full text-sm font-bold mb-10 animate-fade-up" style={{ animationDelay: "0.25s" }}>
          🔥 Pague no PIX e ganhe 15% OFF — somente esta semana
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto mb-10">
          {pressurePhrases.map((phrase, index) => (
            <div
              key={index}
              className="bg-card border border-border/50 rounded-xl p-4 text-sm font-medium text-foreground animate-fade-up"
              style={{ animationDelay: `${(index + 3) * 0.08}s` }}
            >
              {phrase}
            </div>
          ))}
        </div>

        <button
          onClick={onInscricaoClick}
          className="h-14 px-8 sm:px-10 text-sm sm:text-base font-bold rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 group inline-flex items-center cursor-pointer animate-fade-up"
          style={{ animationDelay: "0.6s" }}
        >
          Não quero ficar de fora
          <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </section>
  );
}
