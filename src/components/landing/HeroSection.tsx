import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, MapPin, Sparkles } from "lucide-react";
import { EVENT_DATA } from "@/lib/constants";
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
    <section className="relative min-h-[110vh] flex items-center justify-center overflow-hidden">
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

      {/* Parallax Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center scale-110"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&q=80')",
          transform: `translateY(${scrollY * 0.4}px) scale(1.1)`,
        }}
      />
      
      {/* Deep Multi-layer Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/95 via-primary/90 to-primary/98" />
      <div className="absolute inset-0 bg-gradient-to-tr from-accent/40 via-transparent to-primary/30" />
      <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-primary/20 to-accent/50" />
      
      {/* Radial Glow */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse 80% 50% at 50% 40%, hsl(200 70% 50% / 0.15) 0%, transparent 60%)'
      }} />
      
      {/* Subtle Pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
        transform: `translateY(${scrollY * 0.1}px)`,
      }} />

      {/* Animated Orbs */}
      <div 
        className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] animate-float"
        style={{ transform: `translateY(${scrollY * 0.2}px)` }}
      />
      <div 
        className="absolute bottom-1/4 -right-32 w-[600px] h-[600px] bg-primary-foreground/10 rounded-full blur-[150px] animate-float"
        style={{ animationDelay: '3s', transform: `translateY(${scrollY * 0.15}px)` }}
      />
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/10 rounded-full blur-[200px]"
        style={{ transform: `translate(-50%, -50%) translateY(${scrollY * 0.1}px)` }}
      />

      {/* Content */}
      <div 
        className="relative z-10 container-custom px-6 py-32 text-center"
        style={{ transform: `translateY(${scrollY * 0.3}px)`, opacity: Math.max(0, 1 - scrollY / 600) }}
      >
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Badge */}
          <div 
            className="inline-flex items-center gap-3 bg-primary-foreground/10 backdrop-blur-2xl px-6 py-3 rounded-full border border-primary-foreground/20 shadow-2xl animate-fade-up"
            style={{ animationDelay: '0.1s' }}
          >
            <Sparkles className="w-4 h-4 text-accent" />
            <div className="w-px h-4 bg-primary-foreground/30" />
            <Calendar className="w-4 h-4 text-primary-foreground/80" />
            <span className="text-primary-foreground font-medium tracking-wide">{EVENT_DATA.date}</span>
          </div>

          {/* Pre-title */}
          <p 
            className="text-primary-foreground/60 uppercase tracking-[0.3em] text-sm font-medium animate-fade-up"
            style={{ animationDelay: '0.15s' }}
          >
            Segunda Edição
          </p>

          {/* Main Title - Enhanced */}
          <div className="space-y-2 animate-fade-up" style={{ animationDelay: '0.2s' }}>
            <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold text-primary-foreground leading-[0.9] tracking-tight">
              <span className="block drop-shadow-2xl" style={{ textShadow: '0 4px 30px hsl(215 80% 15% / 0.5)' }}>
                II Simpósio
              </span>
            </h1>
            <div className="relative inline-block">
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.9] tracking-tight bg-gradient-to-r from-primary-foreground via-primary-foreground/90 to-accent bg-clip-text text-transparent">
                TEA & TDAH
              </h1>
              {/* Glow behind title */}
              <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-accent/30 to-primary-foreground/20 -z-10 scale-150" />
            </div>
          </div>

          {/* Countdown Timer with Flip Effect */}
          <div 
            className="py-8 animate-fade-up"
            style={{ animationDelay: '0.25s' }}
          >
            <p className="text-primary-foreground/50 text-sm uppercase tracking-widest mb-6 font-medium">
              Faltam
            </p>
            <div className="flex items-center justify-center gap-2 sm:gap-3 md:gap-4">
              <FlipCard value={timeLeft.days} label="Dias" />
              <div className="text-primary-foreground/40 text-2xl md:text-3xl font-light self-start mt-3 md:mt-4">:</div>
              <FlipCard value={timeLeft.hours} label="Horas" />
              <div className="text-primary-foreground/40 text-2xl md:text-3xl font-light self-start mt-3 md:mt-4">:</div>
              <FlipCard value={timeLeft.minutes} label="Min" />
              <div className="text-primary-foreground/40 text-2xl md:text-3xl font-light self-start mt-3 md:mt-4 hidden sm:block">:</div>
              <div className="hidden sm:block">
                <FlipCard value={timeLeft.seconds} label="Seg" />
              </div>
            </div>
          </div>

          {/* Subtitle */}
          <p 
            className="text-lg md:text-xl lg:text-2xl text-primary-foreground/75 max-w-3xl mx-auto leading-relaxed font-light animate-fade-up"
            style={{ animationDelay: '0.3s' }}
          >
            Um evento transformador que une famílias, profissionais e educadores 
            em busca de conhecimento, acolhimento e novas perspectivas sobre 
            Transtorno do Espectro Autista e TDAH.
          </p>

          {/* Location */}
          <div 
            className="flex items-center justify-center gap-3 text-primary-foreground/70 animate-fade-up"
            style={{ animationDelay: '0.35s' }}
          >
            <div className="w-12 h-12 rounded-2xl bg-primary-foreground/10 flex items-center justify-center backdrop-blur-xl border border-primary-foreground/10 shadow-xl">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-lg font-light">{EVENT_DATA.location}</span>
          </div>

          {/* CTAs */}
          <div 
            className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-8 animate-fade-up"
            style={{ animationDelay: '0.4s' }}
          >
            <Button 
              size="lg" 
              onClick={onInscricaoClick}
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/95 font-semibold px-12 py-8 text-lg rounded-2xl shadow-2xl hover:shadow-[0_20px_60px_-15px_rgba(255,255,255,0.3)] transition-all duration-500 hover:-translate-y-2 btn-glow group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center">
                Quero me inscrever
                <ArrowRight className="w-5 h-5 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onLeadClick}
              className="border-2 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:border-primary-foreground/50 px-12 py-8 text-lg rounded-2xl backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 shadow-xl"
            >
              Quero mais informações
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background via-background/80 to-transparent" />

      {/* Scroll indicator */}
      <div 
        className="absolute bottom-24 left-1/2 -translate-x-1/2 animate-bounce z-20"
        style={{ opacity: Math.max(0, 1 - scrollY / 200) }}
      >
        <div className="w-8 h-14 border-2 border-primary-foreground/40 rounded-full flex items-start justify-center p-2 backdrop-blur-xl bg-primary-foreground/5">
          <div className="w-1.5 h-3 bg-primary-foreground/60 rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
}
