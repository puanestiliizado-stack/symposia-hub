import { MapPin, Calendar, ArrowRight, Users, Info } from "lucide-react";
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
    <section className="relative min-h-[100svh] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={heroBackground}
          alt=""
          className="w-full h-full object-cover"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/65 via-primary/60 to-primary/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full pt-28 pb-6 sm:pt-32 sm:pb-10">
        <div className="container-custom px-5 sm:px-6 max-w-3xl mx-auto">

          {/* Headline */}
          <h1 className="font-display text-[1.55rem] sm:text-3xl md:text-4xl lg:text-[2.65rem] font-bold text-white leading-[1.22] mb-4 sm:mb-5 text-center">
            Entender o TEA e o TDAH com mais clareza pode transformar a forma como você{" "}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
              cuida, ensina e age.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-white/80 text-sm sm:text-base md:text-lg leading-relaxed text-center max-w-2xl mx-auto mb-3">
            Um encontro presencial com especialistas, conteúdos práticos e trocas reais para pais, educadores, estudantes e profissionais que desejam mais segurança, direção e preparo.
          </p>

          {/* Reinforcement phrase */}
          <p className="text-white/60 text-xs sm:text-sm text-center max-w-xl mx-auto mb-5 sm:mb-6 italic">
            Mais do que informação, um dia para ampliar seu olhar e sair com aprendizados que fazem sentido na vida real.
          </p>

          {/* Info pills: date, location */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-2">
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 text-white/90 text-xs sm:text-sm">
              <Calendar className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
              19 de abril
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 text-white/90 text-xs sm:text-sm">
              <MapPin className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
              Teresina, PI
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 text-white/90 text-xs sm:text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
              Vagas limitadas
            </div>
          </div>

          {/* Audience */}
          <p className="text-center text-white/50 text-[11px] sm:text-xs mb-1.5">
            <Users className="w-3 h-3 inline-block mr-1 -mt-0.5" />
            Para pais, familiares, educadores, estudantes e profissionais da área
          </p>

          {/* Price */}
          <p className="text-center text-white/55 text-xs sm:text-sm mb-5 sm:mb-6">
            Inscrição no valor atual de{" "}
            <span className="text-white font-semibold">
              R$ {displayPrice.toFixed(2).replace(".", ",")}
            </span>
          </p>

          {/* On-site notice */}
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

          {/* CTAs */}
          <div className="flex flex-col items-center gap-2.5">
            <button
              onClick={onInscricaoClick}
              className="h-[52px] sm:h-14 px-8 sm:px-10 text-sm sm:text-base font-bold rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-0.5 transition-all duration-300 group inline-flex items-center cursor-pointer"
            >
              Garantir minha vaga
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#programacao"
              className="text-white/60 hover:text-white/80 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              Ver programação ↓
            </a>
          </div>

          {/* Trust microcopy */}
          <p className="text-center text-white/40 text-[10px] sm:text-xs mt-4 tracking-wide">
            Inscrição segura • Confirmação por e-mail • Suporte no WhatsApp • Evento presencial
          </p>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
