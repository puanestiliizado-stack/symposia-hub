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
    <section className="w-full bg-gradient-to-b from-[hsl(210,70%,85%)] via-[hsl(210,60%,88%)] to-background">
      {/* Main image - Full prominence */}
      <div className="w-full">
        <img 
          src={heroBackground} 
          alt="II Simpósio Piauiense de TEA & TDAH" 
          className="w-full h-auto object-contain"
        />
      </div>

      {/* Date and countdown - Below image */}
      <div className="py-8 sm:py-12 px-4 sm:px-6 text-center space-y-4 sm:space-y-6 bg-background">
        {/* Date */}
        <p className="text-foreground/60 text-sm sm:text-base md:text-lg font-light tracking-widest">
          19 de Abril de 2026
        </p>

        {/* Clean Countdown */}
        <div className="flex items-center justify-center gap-3 sm:gap-6 md:gap-8">
          <CountdownUnit value={timeLeft.days} label="dias" />
          <span className="text-foreground/20 text-lg sm:text-xl font-light">:</span>
          <CountdownUnit value={timeLeft.hours} label="horas" />
          <span className="text-foreground/20 text-lg sm:text-xl font-light">:</span>
          <CountdownUnit value={timeLeft.minutes} label="min" />
          <span className="text-foreground/20 text-lg sm:text-xl font-light hidden sm:block">:</span>
          <div className="hidden sm:block">
            <CountdownUnit value={timeLeft.seconds} label="seg" />
          </div>
        </div>
      </div>
    </section>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-2xl sm:text-3xl md:text-5xl font-light text-foreground/80 tabular-nums">
        {value.toString().padStart(2, '0')}
      </span>
      <span className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-foreground/40 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}
