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
    <section className="w-full">
      {/* Hero with overlay */}
      <div className="relative w-full">
        <img 
          src={heroBackground} 
          alt="II Simpósio Piauiense de TEA & TDAH" 
          className="w-full h-auto object-contain"
        />
        
        {/* Date and countdown overlay - positioned at bottom of image */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent py-3 sm:py-8 px-4 sm:px-6 text-center space-y-2 sm:space-y-4">
          {/* Date */}
          <p className="text-white/90 text-[11px] sm:text-sm md:text-base font-light tracking-widest">
            19 de Abril de 2026
          </p>

          {/* Clean Countdown */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6">
            <CountdownUnit value={timeLeft.days} label="dias" />
            <span className="text-white/40 text-base sm:text-lg font-light">:</span>
            <CountdownUnit value={timeLeft.hours} label="horas" />
            <span className="text-white/40 text-base sm:text-lg font-light">:</span>
            <CountdownUnit value={timeLeft.minutes} label="min" />
            <span className="text-white/40 text-base sm:text-lg font-light">:</span>
            <CountdownUnit value={timeLeft.seconds} label="seg" />
          </div>
        </div>
      </div>
    </section>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center min-w-[36px] sm:min-w-[48px]">
      <span className="text-2xl sm:text-3xl md:text-4xl font-light text-white tabular-nums">
        {value.toString().padStart(2, '0')}
      </span>
      <span className="mt-0.5 text-[10px] sm:text-[11px] text-white/70 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
