import { MapPin, Clock, Sparkles, AlertCircle } from "lucide-react";

export function VendaNaHoraSection() {
  return (
    <section className="py-12 sm:py-16 px-4">
      <div className="container-custom max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/8 via-card to-primary/5 p-6 sm:p-10 shadow-[0_20px_60px_-20px_hsl(45deg_90%_50%/0.3)]">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative">
            {/* Top badge */}
            <div className="flex justify-center mb-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-500/40 px-4 py-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Decidiu de última hora?
                </span>
              </div>
            </div>

            <h3 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight text-center">
              Vai ter ingresso na hora
            </h3>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-center max-w-2xl mx-auto mb-4">
              Se ainda houver disponibilidade, você poderá adquirir seu ingresso diretamente <strong className="text-foreground">no local do evento</strong>.
            </p>

            <p className="text-sm sm:text-base text-foreground/80 leading-relaxed text-center max-w-2xl mx-auto mb-3">
              Mesmo que você decida de última hora, ainda pode participar. O simpósio acontece ao longo do dia, com programação até <strong className="text-foreground">17:30</strong> — então ainda faz sentido estar presente, aprender e aproveitar esse momento.
            </p>

            {/* Impact phrase */}
            <div className="my-6 px-4 sm:px-8 py-4 rounded-2xl bg-foreground/5 border-l-4 border-primary max-w-2xl mx-auto">
              <p className="text-base sm:text-lg font-display font-semibold text-foreground italic text-center leading-snug">
                "Não perca tempo. Se faz sentido para você, ainda dá tempo de ir."
              </p>
            </div>

            {/* Info chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4">
              <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50 text-xs sm:text-sm">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                <span className="text-foreground font-medium">Auditório Colégio Adventista — Teresina/PI</span>
              </div>
              <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50 text-xs sm:text-sm">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span className="text-foreground font-medium">Programação até 17:30</span>
              </div>
              <div className="flex items-center gap-1.5 bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/50 text-xs sm:text-sm">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-foreground font-medium">Sujeito à disponibilidade</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground text-center italic">
              Recomendamos chegar o quanto antes para aproveitar melhor a programação.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
