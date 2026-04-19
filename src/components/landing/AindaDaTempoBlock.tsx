import { Clock, MapPin, Sparkles, ArrowRight } from "lucide-react";

interface AindaDaTempoBlockProps {
  onInscricaoClick?: () => void;
}

/**
 * Bloco premium "Ainda dá tempo" — destaque abaixo do hero.
 * Comunica urgência humana + venda no local + programação até 17:30.
 */
export function AindaDaTempoBlock({ onInscricaoClick }: AindaDaTempoBlockProps) {
  return (
    <section className="py-10 sm:py-14 px-4">
      <div className="container-custom max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-card to-amber-500/5 p-6 sm:p-10 shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.35)]">
          {/* Decorative glow */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col items-center text-center">
            {/* Pulsing badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 border border-primary/30 px-4 py-1.5 mb-5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-primary">
                Acontece amanhã
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
              Ainda dá tempo de participar
            </h2>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mb-3">
              O <strong className="text-foreground">II Simpósio Piauiense de TEA &amp; TDAH</strong> acontece amanhã, com programação até <strong className="text-foreground">17:30</strong>. Mesmo que você não chegue no início da manhã, ainda vale a pena viver esse dia de aprendizado, troca e atualização.
            </p>

            <p className="text-sm sm:text-base text-foreground/75 leading-relaxed max-w-2xl mb-6">
              Se preferir, você também poderá comprar seu ingresso <strong className="text-primary">no local do evento</strong>, conforme disponibilidade.
            </p>

            {/* Info chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-7">
              <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50 text-xs sm:text-sm">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span className="text-foreground font-medium">Programação até 17:30</span>
              </div>
              <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50 text-xs sm:text-sm">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                <span className="text-foreground font-medium">Ingresso também no local</span>
              </div>
              <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50 text-xs sm:text-sm">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-foreground font-medium">Vagas limitadas</span>
              </div>
            </div>

            {onInscricaoClick && (
              <button
                onClick={onInscricaoClick}
                className="group inline-flex items-center gap-2 h-[52px] sm:h-14 px-7 sm:px-9 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground font-bold text-sm sm:text-base shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.6)] hover:shadow-[0_15px_40px_-10px_hsl(var(--primary)/0.7)] hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                Garanta agora ou compre no local
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            )}

            <p className="text-xs text-muted-foreground/80 mt-4 italic">
              Recomendamos chegar o quanto antes para aproveitar melhor a programação.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
