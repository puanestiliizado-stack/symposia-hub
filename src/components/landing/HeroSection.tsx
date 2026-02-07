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
    <section className="relative min-h-screen w-full overflow-hidden flex flex-col">
      {/* Full-screen background image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${heroBackground})`,
        }}
      />
      
      {/* Subtle gradient for content readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/30" />

      {/* Bottom content area */}
      <div className="relative z-10 mt-auto pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Date - Minimal */}
          <p className="text-white/90 text-lg md:text-xl font-light tracking-widest uppercase">
            19 de Abril 2026
          </p>

          {/* Countdown - Subtle */}
          <div className="flex items-center justify-center gap-4 md:gap-6">
            <CountdownUnit value={timeLeft.days} label="dias" />
            <span className="text-white/40 text-2xl font-light">:</span>
            <CountdownUnit value={timeLeft.hours} label="horas" />
            <span className="text-white/40 text-2xl font-light">:</span>
            <CountdownUnit value={timeLeft.minutes} label="min" />
            <span className="text-white/40 text-2xl font-light hidden sm:block">:</span>
            <div className="hidden sm:block">
              <CountdownUnit value={timeLeft.seconds} label="seg" />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce z-20">
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 bg-white/5 backdrop-blur-sm">
          <div className="w-1 h-2 bg-white/50 rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 md:px-5 md:py-4 border border-white/20">
        <span className="text-2xl md:text-4xl font-bold text-white tabular-nums">
          {value.toString().padStart(2, '0')}
        </span>
      </div>
      <span className="mt-2 text-xs text-white/60 uppercase tracking-wider font-medium">
        {label}
      </span>
    </div>
  );
}
