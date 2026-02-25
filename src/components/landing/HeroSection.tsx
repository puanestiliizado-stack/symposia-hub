import { useEffect, useState } from "react";
import heroBackground from "@/assets/hero-background.png";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function useCountdown(targetDate: string): TimeLeft {
  const calculateTimeLeft = (): TimeLeft => {
    const difference = new Date(targetDate).getTime() - new Date().getTime();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

export function HeroSection() {
  const timeLeft = useCountdown("2026-04-19T08:00:00");

  return (
    <section className="w-full pt-20">
      <div className="relative w-full">
        <img 
          src={heroBackground} 
          alt="II Simpósio Piauiense de TEA & TDAH" 
          className="w-full h-auto object-contain block"
        />
        
        {/* Desktop overlay */}
        <div className="hidden sm:block absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent py-8 px-6 text-center space-y-4">
          <p className="text-white/90 text-sm md:text-base font-light tracking-widest">
            19 de Abril de 2026
          </p>
          <div className="flex items-center justify-center gap-4 md:gap-6">
            <CountdownUnit value={timeLeft.days} label="dias" variant="desktop" />
            <span className="text-white/40 text-lg font-light">:</span>
            <CountdownUnit value={timeLeft.hours} label="horas" variant="desktop" />
            <span className="text-white/40 text-lg font-light">:</span>
            <CountdownUnit value={timeLeft.minutes} label="min" variant="desktop" />
            <span className="text-white/40 text-lg font-light">:</span>
            <CountdownUnit value={timeLeft.seconds} label="seg" variant="desktop" />
          </div>
        </div>
      </div>

      {/* Mobile countdown - separate block below image */}
      <div className="sm:hidden" style={{ background: 'var(--gradient-primary)' }}>
        <div className="py-5 px-4 text-center space-y-3">
          <p className="text-primary-foreground/80 text-[10px] font-medium uppercase tracking-[0.2em]">
            Faltam para o evento
          </p>
          <div className="flex items-center justify-center gap-2">
            {[
              { value: timeLeft.days, label: "Dias" },
              { value: timeLeft.hours, label: "Hrs" },
              { value: timeLeft.minutes, label: "Min" },
              { value: timeLeft.seconds, label: "Seg" },
            ].map((item, i) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="flex flex-col items-center">
                  <div className="bg-primary-foreground/15 backdrop-blur-sm rounded-lg w-[52px] h-[52px] flex items-center justify-center border border-primary-foreground/10">
                    <span className="text-2xl font-semibold text-primary-foreground tabular-nums">
                      {item.value.toString().padStart(2, '0')}
                    </span>
                  </div>
                  <span className="mt-1.5 text-[9px] text-primary-foreground/60 uppercase tracking-wider font-medium">
                    {item.label}
                  </span>
                </div>
                {i < 3 && (
                  <span className="text-primary-foreground/30 text-lg font-light mb-4">:</span>
                )}
              </div>
            ))}
          </div>
          <p className="text-primary-foreground/70 text-[11px] tracking-wider">
            19 de Abril de 2026 · Teresina, PI
          </p>
        </div>
      </div>
    </section>
  );
}

function CountdownUnit({ value, label, variant }: { value: number; label: string; variant: "desktop" }) {
  return (
    <div className="flex flex-col items-center min-w-[48px]">
      <span className="text-3xl md:text-4xl font-light text-white tabular-nums">
        {value.toString().padStart(2, '0')}
      </span>
      <span className="mt-0.5 text-[11px] text-white/70 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
