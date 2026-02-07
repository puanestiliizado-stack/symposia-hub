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
    <section className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-between py-24 px-6 bg-gradient-to-b from-[hsl(210,70%,85%)] via-[hsl(210,60%,88%)] to-[hsl(210,50%,92%)]">
      
      {/* Top - Event name minimal */}
      <div className="text-center space-y-2 animate-fade-up">
        <p className="text-foreground/50 text-sm tracking-[0.3em] uppercase font-medium">
          Segunda Edição
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-foreground/80 tracking-wide">
          Simpósio Piauiense de TEA & TDAH
        </h1>
      </div>

      {/* Center - Logo smaller and centered */}
      <div className="flex-1 flex items-center justify-center py-8">
        <img 
          src={heroBackground} 
          alt="II Simpósio Piauiense de TEA & TDAH" 
          className="w-full max-w-md md:max-w-lg h-auto object-contain animate-fade-up drop-shadow-xl"
          style={{ animationDelay: '0.1s' }}
        />
      </div>

      {/* Bottom - Date and clean countdown */}
      <div className="text-center space-y-6 animate-fade-up" style={{ animationDelay: '0.2s' }}>
        {/* Date */}
        <p className="text-foreground/60 text-base md:text-lg font-light tracking-widest">
          19 de Abril de 2026
        </p>

        {/* Clean Countdown */}
        <div className="flex items-center justify-center gap-6 md:gap-8">
          <CountdownUnit value={timeLeft.days} label="dias" />
          <span className="text-foreground/20 text-xl font-light">:</span>
          <CountdownUnit value={timeLeft.hours} label="horas" />
          <span className="text-foreground/20 text-xl font-light">:</span>
          <CountdownUnit value={timeLeft.minutes} label="min" />
          <span className="text-foreground/20 text-xl font-light hidden sm:block">:</span>
          <div className="hidden sm:block">
            <CountdownUnit value={timeLeft.seconds} label="seg" />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border border-foreground/20 rounded-full flex items-start justify-center p-1.5">
          <div className="w-1 h-2 bg-foreground/30 rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-3xl md:text-5xl font-light text-foreground/80 tabular-nums">
        {value.toString().padStart(2, '0')}
      </span>
      <span className="mt-1 text-xs text-foreground/40 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
