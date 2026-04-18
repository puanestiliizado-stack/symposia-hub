import { Info, MapPin, Clock } from "lucide-react";

export function VendaNaHoraSection() {
  return (
    <section className="py-12 sm:py-16 px-4">
      <div className="container-custom max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-card via-card to-muted/30 p-6 sm:p-10 shadow-[0_8px_30px_-12px_hsl(var(--foreground)/0.1)]">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row gap-6 items-start">
            <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Info className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-3 leading-tight">
                Também haverá ingressos disponíveis na hora
              </h3>
              <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-4">
                Caso ainda haja disponibilidade, os ingressos também poderão ser adquiridos
                presencialmente no local do evento.
              </p>
              <p className="text-foreground/80 text-sm sm:text-base leading-relaxed mb-5">
                Mas para garantir sua participação com antecedência e aproveitar a condição
                especial de hoje, o ideal é confirmar sua vaga agora.
              </p>
              <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>Auditório Colégio Adventista — Teresina/PI</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>Recomendamos compra antecipada</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
