import { useEffect, useState } from "react";
import { MapPin, Calendar, Users, Zap, ArrowRight } from "lucide-react";
import heroBackground from "@/assets/hero-background.png";

const PURCHASE_URL = "https://simpósio-piteaetdah.com.br";

interface HeroSectionProps {
  onInscricaoClick: () => void;
  lotInfo: {
    lot: number;
    remainingInLot: number;
    estudantePrice: number;
    vipPrice: number;
    soldOut: boolean;
  };
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function useCountdown(targetDate: string): TimeLeft {
  const calculateTimeLeft = (): TimeLeft => {
    const difference = new Date(targetDate).getTime() - new Date().getTime();
    if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

export function HeroSection({ onInscricaoClick, lotInfo }: HeroSectionProps) {
  const timeLeft = useCountdown("2026-04-19T08:00:00");

  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden">
      {/* Background image with overlay */}
      <div className="absolute inset-0">
        <img
          src={heroBackground}
          alt=""
          className="w-full h-full object-cover"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/90 via-primary/80 to-primary/95" />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-accent/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full pt-24 pb-8 sm:pt-28 sm:pb-16">
        <div className="container-custom px-5 sm:px-6">
          {/* Badge */}
          <div className="flex justify-center mb-6 sm:mb-8 animate-fade-up">
            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 text-white/90 text-xs sm:text-sm font-medium px-4 py-2 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Inscrições abertas — Vagas limitadas
            </span>
          </div>

          {/* Headline */}
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
            <h1
              className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.15] mb-4 sm:mb-6 animate-fade-up"
              style={{ animationDelay: "0.1s" }}
            >
              Transforme o cuidado de quem{" "}
              <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
                você ama
              </span>
            </h1>
            <p
              className="text-white/80 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mx-auto animate-fade-up"
              style={{ animationDelay: "0.2s" }}
            >
              O maior encontro sobre TEA e TDAH do Piauí. Um dia inteiro de conhecimento,
              acolhimento e ferramentas práticas para pais, educadores e profissionais.
            </p>
          </div>

          {/* Info pills */}
          <div
            className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 animate-fade-up"
            style={{ animationDelay: "0.3s" }}
          >
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-white/90 text-xs sm:text-sm">
              <Calendar className="w-4 h-4 text-amber-300" />
              19 de Abril de 2026
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-white/90 text-xs sm:text-sm">
              <MapPin className="w-4 h-4 text-amber-300" />
              Teresina, PI
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-white/90 text-xs sm:text-sm">
              <Users className="w-4 h-4 text-amber-300" />
              Pais · Educadores · Profissionais
            </div>
          </div>

          {/* CTA Block */}
          <div
            className="flex flex-col items-center gap-4 mb-8 sm:mb-12 animate-fade-up"
            style={{ animationDelay: "0.4s" }}
          >
            <a
              href={PURCHASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-14 sm:h-16 px-8 sm:px-12 text-base sm:text-lg font-bold rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 group inline-flex items-center"
            >
              Quero garantir minha vaga
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </a>

            {/* Urgency line */}
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                <Zap className="w-3.5 h-3.5" />
                15% OFF no PIX (Público Geral)
              </span>
              <span className="hidden sm:block w-1 h-1 rounded-full bg-white/30" />
              <span className="text-white/60">
                A partir de{" "}
                <span className="text-white font-semibold">
                  R$ {lotInfo.estudantePrice.toFixed(2).replace(".", ",")}
                </span>
              </span>
              {lotInfo.remainingInLot <= 50 && !lotInfo.soldOut && (
                <>
                  <span className="hidden sm:block w-1 h-1 rounded-full bg-white/30" />
                  <span className="text-amber-300/90 font-medium">
                    Vagas limitadas neste valor
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Countdown */}
          <div
            className="max-w-md mx-auto animate-fade-up"
            style={{ animationDelay: "0.5s" }}
          >
            <p className="text-center text-white/50 text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium mb-3">
              O evento começa em
            </p>
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              {[
                { value: timeLeft.days, label: "Dias" },
                { value: timeLeft.hours, label: "Hrs" },
                { value: timeLeft.minutes, label: "Min" },
                { value: timeLeft.seconds, label: "Seg" },
              ].map((item, i) => (
                <div key={item.label} className="flex items-center gap-2 sm:gap-3">
                  <div className="flex flex-col items-center">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center border border-white/10">
                      <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                        {item.value.toString().padStart(2, "0")}
                      </span>
                    </div>
                    <span className="mt-1.5 text-[9px] sm:text-[10px] text-white/50 uppercase tracking-wider font-medium">
                      {item.label}
                    </span>
                  </div>
                  {i < 3 && (
                    <span className="text-white/20 text-lg font-light mb-5">:</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
