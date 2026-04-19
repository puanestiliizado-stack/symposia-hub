import { ArrowRight, Clock, Coffee, CheckCircle2, Zap } from "lucide-react";
import heroBackground from "@/assets/hero-background.jpg";
import type { LotInfo } from "@/hooks/useLotInfo";

interface HeroSectionProps {
  onInscricaoClick: () => void;
  lotInfo: LotInfo;
}

export function HeroSection({ onInscricaoClick }: HeroSectionProps) {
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
        <div className="absolute inset-0 bg-gradient-to-b from-primary/85 via-primary/80 to-primary/90" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full pt-24 pb-8 sm:pt-28 sm:pb-12">
        <div className="container-custom px-5 sm:px-6 max-w-3xl mx-auto">

          {/* Urgency badge */}
          <div className="flex justify-center mb-5">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 rounded-full px-4 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/30 animate-pulse">
              <Zap className="w-3.5 h-3.5 fill-amber-950" />
              Hoje • Ainda dá tempo de participar
            </div>
          </div>

          {/* Headline */}
          <h1 className="font-display text-[1.65rem] sm:text-3xl md:text-[2.4rem] lg:text-[2.85rem] font-bold text-white leading-[1.15] mb-4 sm:mb-5 text-center uppercase">
            Autismo e TDAH precisam deixar de ser{" "}
            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
              desinformação.
            </span>
            <br className="hidden sm:block" />
            <span className="block mt-1 sm:mt-2 text-white/95">Faça parte você também.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-white/85 text-sm sm:text-base md:text-lg leading-relaxed text-center max-w-2xl mx-auto mb-3">
            O II Simpósio Piauiense de TEA & TDAH acontece <strong className="text-white">amanhã</strong> e reúne aprendizado, orientação, troca de experiências e reflexões importantes para pais, educadores, estudantes e profissionais.
          </p>

          {/* Reinforcement phrase */}
          <p className="text-white/70 text-xs sm:text-sm text-center max-w-xl mx-auto mb-6 italic">
            Mesmo que você chegue depois das 8h ou 9h, ainda poderá aproveitar palestras, coffee break e momentos importantes da programação, que segue até 17:30.
          </p>

          {/* PRICE BLOCK — máximo destaque */}
          <div className="max-w-sm mx-auto mb-6">
            <div className="relative bg-gradient-to-br from-amber-400 via-yellow-300 to-amber-400 rounded-2xl p-5 sm:p-6 shadow-2xl shadow-amber-500/40 border-2 border-amber-200">
              {/* Selo */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                  <Zap className="w-3 h-3 fill-white" />
                  Oportunidade
                </span>
              </div>

              <p className="text-amber-950/80 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-center mb-1">
                Ingresso hoje
              </p>
              <p className="text-amber-950 text-center font-display font-black leading-none text-5xl sm:text-6xl md:text-[4.5rem] tracking-tight">
                R$ 127<span className="text-3xl sm:text-4xl md:text-5xl">,90</span>
              </p>
              <p className="text-amber-950/75 text-[11px] sm:text-xs text-center mt-2 font-semibold">
                Valor especial disponível agora
              </p>
            </div>
          </div>

          {/* Quebra de objeção — 3 pontos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-2xl mx-auto mb-6">
            <div className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 text-white/90 text-xs sm:text-[13px]">
              <Clock className="w-4 h-4 text-amber-300 flex-shrink-0" />
              <span>Programação até 17:30</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 text-white/90 text-xs sm:text-[13px]">
              <Coffee className="w-4 h-4 text-amber-300 flex-shrink-0" />
              <span>Coffee break incluso</span>
            </div>
            <div className="flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 text-white/90 text-xs sm:text-[13px]">
              <CheckCircle2 className="w-4 h-4 text-amber-300 flex-shrink-0" />
              <span>Vale a pena chegar mais tarde</span>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={onInscricaoClick}
              className="w-full sm:w-auto h-[56px] sm:h-14 px-10 sm:px-12 text-base sm:text-lg font-bold rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.6)] hover:-translate-y-0.5 transition-all duration-300 group inline-flex items-center justify-center cursor-pointer"
            >
              Garantir agora
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#programacao"
              className="text-white/70 hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer underline-offset-4 hover:underline"
            >
              Ver programação ↓
            </a>
          </div>

          {/* Microcopy de apoio */}
          <p className="text-center text-white/55 text-[11px] sm:text-xs mt-5 tracking-wide">
            Também haverá venda no local, conforme disponibilidade.
          </p>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
