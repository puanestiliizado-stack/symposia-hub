import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar } from "lucide-react";
import { EVENT_DATA } from "@/lib/constants";
import heroLogo from "@/assets/hero-logo.jpeg";
import { useEffect, useState, useRef } from "react";

interface HeroSectionProps {
  onLeadClick: () => void;
  onInscricaoClick: () => void;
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

function FlipCard({ value, label }: { value: number; label: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isFlipping, setIsFlipping] = useState(false);
  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      setIsFlipping(true);
      
      // Change the number halfway through the flip
      const timer = setTimeout(() => {
        setDisplayValue(value);
      }, 150);

      // End the flip animation
      const endTimer = setTimeout(() => {
        setIsFlipping(false);
        prevValue.current = value;
      }, 300);

      return () => {
        clearTimeout(timer);
        clearTimeout(endTimer);
      };
    }
  }, [value]);

  const formattedValue = displayValue.toString().padStart(2, '0');
  const digit1 = formattedValue[0];
  const digit2 = formattedValue[1];

  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-1">
        <FlipDigit digit={digit1} isFlipping={isFlipping} delay={0} />
        <FlipDigit digit={digit2} isFlipping={isFlipping} delay={50} />
      </div>
      <span className="mt-3 text-xs sm:text-sm text-primary-foreground/60 uppercase tracking-widest font-medium">
        {label}
      </span>
    </div>
  );
}

function FlipDigit({ digit, isFlipping, delay }: { digit: string; isFlipping: boolean; delay: number }) {
  const [currentDigit, setCurrentDigit] = useState(digit);
  const [nextDigit, setNextDigit] = useState(digit);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (digit !== currentDigit) {
      setNextDigit(digit);
      const timer = setTimeout(() => {
        setFlipping(true);
      }, delay);

      const updateTimer = setTimeout(() => {
        setCurrentDigit(digit);
        setFlipping(false);
      }, 300 + delay);

      return () => {
        clearTimeout(timer);
        clearTimeout(updateTimer);
      };
    }
  }, [digit, currentDigit, delay]);

  return (
    <div className="relative w-8 h-12 sm:w-10 sm:h-14 md:w-12 md:h-16" style={{ perspective: '300px' }}>
      {/* Background card */}
      <div className="absolute inset-0 rounded-lg bg-primary-foreground/10 backdrop-blur-xl border border-primary-foreground/20 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-foreground/10 via-transparent to-primary-foreground/5" />
      </div>

      {/* Top half (static) */}
      <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-lg">
        <div className="absolute inset-0 flex items-end justify-center pb-0">
          <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground tabular-nums translate-y-1/2">
            {currentDigit}
          </span>
        </div>
      </div>

      {/* Bottom half (static) */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-lg bg-primary-foreground/5">
        <div className="absolute inset-0 flex items-start justify-center pt-0">
          <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground/90 tabular-nums -translate-y-1/2">
            {flipping ? nextDigit : currentDigit}
          </span>
        </div>
      </div>

      {/* Center line */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-primary/30 z-10" />

      {/* Flipping top card */}
      {flipping && (
        <div 
          className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-lg bg-primary-foreground/10 backdrop-blur-xl border border-primary-foreground/20 origin-bottom z-20"
          style={{
            animation: 'flipTop 0.3s ease-in forwards',
            backfaceVisibility: 'hidden',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-primary-foreground/10 to-transparent" />
          <div className="absolute inset-0 flex items-end justify-center pb-0">
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground tabular-nums translate-y-1/2">
              {currentDigit}
            </span>
          </div>
        </div>
      )}

      {/* Flipping bottom card */}
      {flipping && (
        <div 
          className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-lg bg-primary-foreground/10 backdrop-blur-xl border border-primary-foreground/20 origin-top z-20"
          style={{
            animation: 'flipBottom 0.3s ease-out 0.15s forwards',
            backfaceVisibility: 'hidden',
            transform: 'rotateX(90deg)',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary-foreground/5" />
          <div className="absolute inset-0 flex items-start justify-center pt-0">
            <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground/90 tabular-nums -translate-y-1/2">
              {nextDigit}
            </span>
          </div>
        </div>
      )}

      {/* Shine effect */}
      <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-foreground/20 via-transparent to-transparent opacity-50" />
      </div>

      {/* Bottom reflection */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-accent/20 blur-lg rounded-full" />
    </div>
  );
}

export function HeroSection({ onLeadClick, onInscricaoClick }: HeroSectionProps) {
  const [scrollY, setScrollY] = useState(0);
  const timeLeft = useCountdown(EVENT_DATA.dateISO);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white">
      {/* Flip animation styles */}
      <style>{`
        @keyframes flipTop {
          0% {
            transform: rotateX(0deg);
          }
          100% {
            transform: rotateX(-90deg);
          }
        }
        @keyframes flipBottom {
          0% {
            transform: rotateX(90deg);
          }
          100% {
            transform: rotateX(0deg);
          }
        }
      `}</style>

      {/* Logo Image as Background/Hero */}
      <div 
        className="absolute inset-0 flex items-center justify-center"
        style={{ transform: `translateY(${scrollY * 0.2}px)` }}
      >
        <img 
          src={heroLogo} 
          alt="II Simpósio Piauiense de TEA & TDAH" 
          className="w-full h-full object-contain max-w-4xl mx-auto p-8"
        />
      </div>

      {/* Subtle overlay for content readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/90" />

      {/* Content */}
      <div 
        className="relative z-10 container-custom px-6 py-32 text-center flex flex-col items-center justify-end min-h-screen pb-40"
        style={{ opacity: Math.max(0, 1 - scrollY / 600) }}
      >
        <div className="max-w-5xl mx-auto space-y-6 bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-xl border border-border/20">
          {/* Segunda Edição Badge */}
          <p 
            className="text-foreground/60 uppercase tracking-[0.3em] text-sm font-medium animate-fade-up"
            style={{ animationDelay: '0.1s' }}
          >
            Segunda Edição
          </p>

          {/* Date Badge */}
          <div 
            className="inline-flex items-center gap-3 bg-primary/10 px-6 py-3 rounded-full border border-primary/20 shadow-lg animate-fade-up"
            style={{ animationDelay: '0.15s' }}
          >
            <Calendar className="w-5 h-5 text-primary" />
            <span className="text-primary font-semibold tracking-wide text-lg">{EVENT_DATA.date}</span>
          </div>

          {/* Countdown Timer with Flip Effect */}
          <div 
            className="py-6 animate-fade-up"
            style={{ animationDelay: '0.2s' }}
          >
            <p className="text-foreground/50 text-sm uppercase tracking-widest mb-6 font-medium">
              Faltam
            </p>
            <div className="flex items-center justify-center gap-2 sm:gap-3 md:gap-4">
              <FlipCardLight value={timeLeft.days} label="Dias" />
              <div className="text-foreground/30 text-2xl md:text-3xl font-light self-start mt-3 md:mt-4">:</div>
              <FlipCardLight value={timeLeft.hours} label="Horas" />
              <div className="text-foreground/30 text-2xl md:text-3xl font-light self-start mt-3 md:mt-4">:</div>
              <FlipCardLight value={timeLeft.minutes} label="Min" />
              <div className="text-foreground/30 text-2xl md:text-3xl font-light self-start mt-3 md:mt-4 hidden sm:block">:</div>
              <div className="hidden sm:block">
                <FlipCardLight value={timeLeft.seconds} label="Seg" />
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-fade-up"
            style={{ animationDelay: '0.3s' }}
          >
            <Button 
              size="lg" 
              onClick={onInscricaoClick}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-10 py-7 text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 btn-glow group"
            >
              <span className="flex items-center">
                Quero me inscrever
                <ArrowRight className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onLeadClick}
              className="border-2 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 px-10 py-7 text-lg rounded-2xl transition-all duration-500 hover:-translate-y-1 shadow-lg"
            >
              Quero mais informações
            </Button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div 
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-20"
        style={{ opacity: Math.max(0, 1 - scrollY / 200) }}
      >
        <div className="w-8 h-14 border-2 border-primary/40 rounded-full flex items-start justify-center p-2 bg-white/50 backdrop-blur-sm">
          <div className="w-1.5 h-3 bg-primary/60 rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}

// Light theme version of FlipCard for white background
function FlipCardLight({ value, label }: { value: number; label: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isFlipping, setIsFlipping] = useState(false);
  const prevValue = useRef(value);

  useEffect(() => {
    if (prevValue.current !== value) {
      setIsFlipping(true);
      
      const timer = setTimeout(() => {
        setDisplayValue(value);
      }, 150);

      const endTimer = setTimeout(() => {
        setIsFlipping(false);
        prevValue.current = value;
      }, 300);

      return () => {
        clearTimeout(timer);
        clearTimeout(endTimer);
      };
    }
  }, [value]);

  const formattedValue = displayValue.toString().padStart(2, '0');
  const digit1 = formattedValue[0];
  const digit2 = formattedValue[1];

  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-1">
        <FlipDigitLight digit={digit1} isFlipping={isFlipping} delay={0} />
        <FlipDigitLight digit={digit2} isFlipping={isFlipping} delay={50} />
      </div>
      <span className="mt-3 text-xs sm:text-sm text-foreground/50 uppercase tracking-widest font-medium">
        {label}
      </span>
    </div>
  );
}

function FlipDigitLight({ digit, isFlipping, delay }: { digit: string; isFlipping: boolean; delay: number }) {
  const [currentDigit, setCurrentDigit] = useState(digit);
  const [nextDigit, setNextDigit] = useState(digit);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (digit !== currentDigit) {
      setNextDigit(digit);
      const timer = setTimeout(() => {
        setFlipping(true);
      }, delay);

      const updateTimer = setTimeout(() => {
        setCurrentDigit(digit);
        setFlipping(false);
      }, 300 + delay);

      return () => {
        clearTimeout(timer);
        clearTimeout(updateTimer);
      };
    }
  }, [digit, currentDigit, delay]);

  return (
    <div className="relative w-10 h-14 sm:w-12 sm:h-16 md:w-14 md:h-20" style={{ perspective: '300px' }}>
      {/* Background card */}
      <div className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/20 shadow-lg overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-primary/10" />
      </div>

      {/* Top half */}
      <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-xl">
        <div className="absolute inset-0 flex items-end justify-center pb-0">
          <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary tabular-nums translate-y-1/2">
            {currentDigit}
          </span>
        </div>
      </div>

      {/* Bottom half */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-xl bg-primary/5">
        <div className="absolute inset-0 flex items-start justify-center pt-0">
          <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary/80 tabular-nums -translate-y-1/2">
            {flipping ? nextDigit : currentDigit}
          </span>
        </div>
      </div>

      {/* Center line */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-primary/20 z-10" />
    </div>
  );
}
