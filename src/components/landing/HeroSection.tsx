import { MapPin, Calendar, ArrowRight, Info } from "lucide-react";
import heroBackground from "@/assets/hero-background.jpg";
import { EVENT_DATA } from "@/lib/constants";
import type { LotInfo } from "@/hooks/useLotInfo";
import { useEventDateRules } from "@/hooks/useEventDateRules";

interface HeroSectionProps {
  onInscricaoClick: () => void;
  lotInfo: LotInfo;
}

export function HeroSection({ onInscricaoClick, lotInfo }: HeroSectionProps) {
  const { isPriceUpdated, showOnsiteNotice, unifiedPrice } = useEventDateRules();

  const displayPrice = isPriceUpdated ? unifiedPrice : lotInfo.estudantePrice;

  return (
    <section className="relative min-h-[90svh] flex items-center overflow-hidden">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src={heroBackground}
          alt=""
          className="w-full h-full object-cover"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/90 via-primary/85 to-primary/95" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full pt-28 pb-8 sm:pt-32 sm:pb-12">
        <div className="container-custom px-5 sm:px-6">
          {/* Badge */}
          <div className="flex justify-center mb-5 sm:mb-6">
            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 text-white/90 text-xs font-medium px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Inscrições abertas — Vagas limitadas
            </span>
          </div>

          {/* Headline */}
          <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-[1.2] mb-3 sm:mb-4">
              Um encontro para entender, acolher e agir com mais segurança diante do{" "}
              <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
                TEA e do TDAH
              </span>
            </h1>
            <p className="text-white/80 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
              Um dia de aprendizado prático, troca de experiências e orientação com especialistas para pais, educadores, estudantes e profissionais que desejam ampliar seu olhar e sua capacidade de cuidado.
            </p>
          </div>

          {/* Info pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-3">
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 text-white/90 text-xs sm:text-sm">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              {EVENT_DATA.date}
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 text-white/90 text-xs sm:text-sm">
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              Teresina, PI
            </div>
          </div>

          {/* Microcopy */}
          <p className="text-center text-white/50 text-[11px] sm:text-xs mb-5">
            Evento presencial • Vagas limitadas • Confirmação por e-mail
          </p>

          {/* On-site ticket sales notice */}
          {showOnsiteNotice && (
            <div className="max-w-xl mx-auto mb-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Info className="w-4 h-4 text-amber-300" />
                  <h3 className="text-white font-display text-sm sm:text-base font-bold uppercase tracking-wide">
                    Vendas de ingressos no local
                  </h3>
                </div>
                <div className="space-y-1 text-center text-white/85 text-xs sm:text-sm">
                  <p><strong>Estudante:</strong> apresente carteirinha ou comprovante de matrícula.</p>
                  <p><strong>Pessoas com autismo:</strong> entrada com 60% de desconto.</p>
                </div>
              </div>
            </div>
          )}

          {/* CTA Block */}
          <div className="flex flex-col items-center gap-3 mb-4">
            <button
              onClick={onInscricaoClick}
              className="h-13 sm:h-14 px-8 sm:px-10 text-sm sm:text-base font-bold rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-0.5 transition-all duration-300 group inline-flex items-center cursor-pointer"
            >
              Garantir minha vaga
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#programacao"
              className="text-white/60 hover:text-white/80 text-xs sm:text-sm font-medium transition-colors"
            >
              Ver programação ↓
            </a>

            {/* Price info */}
            <span className="text-white/50 text-xs">
              A partir de{" "}
              <span className="text-white/80 font-semibold">
                R$ {displayPrice.toFixed(2).replace(".", ",")}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
