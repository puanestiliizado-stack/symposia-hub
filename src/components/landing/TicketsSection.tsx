import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Crown, Sparkles } from "lucide-react";
import { TICKET_TYPES } from "@/lib/constants";
import confetti from "canvas-confetti";

interface TicketsSectionProps {
  onSelect: (type: keyof typeof TICKET_TYPES) => void;
}

const features = {
  estudante: [
    "Acesso a todas as palestras",
    "Material didático digital",
    "Coffee break incluso",
    "Certificado de participação",
  ],
  profissional: [
    "Acesso a todas as palestras",
    "Material didático digital",
    "Coffee break incluso",
    "Certificado de participação",
    "Networking exclusivo",
    "Acesso aos slides",
  ],
  vip: [
    "Acesso a todas as palestras",
    "Material didático digital",
    "Coffee break premium",
    "Certificado premium impresso",
    "Networking exclusivo",
    "Acesso aos slides",
    "Kit exclusivo do evento",
    "Lugar reservado na primeira fila",
  ],
};

const triggerVIPConfetti = () => {
  const duration = 3000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

  const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

  const interval = window.setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);

    // Confetti from left
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      colors: ['#FFD700', '#FFA500', '#FF6347', '#4169E1', '#32CD32'],
    });

    // Confetti from right
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      colors: ['#FFD700', '#FFA500', '#FF6347', '#4169E1', '#32CD32'],
    });
  }, 250);

  // Initial burst from center
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FFD700', '#FFA500', '#FFEC8B', '#FFE4B5'],
    zIndex: 9999,
  });

  // Star-shaped confetti
  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#FFD700', '#FFA500'],
      shapes: ['circle'],
      zIndex: 9999,
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#FFD700', '#FFA500'],
      shapes: ['circle'],
      zIndex: 9999,
    });
  }, 200);
};

export function TicketsSection({ onSelect }: TicketsSectionProps) {
  const handleSelect = (key: keyof typeof TICKET_TYPES) => {
    if (key === "vip") {
      triggerVIPConfetti();
    }
    onSelect(key);
  };

  return (
    <section id="ingressos" className="section-padding relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      
      <div className="container-custom relative">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <span 
            className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Investimento
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Ingressos
          </h2>
          <p 
            className="text-muted-foreground text-lg leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Escolha a categoria que melhor se adapta às suas necessidades.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 max-w-6xl mx-auto items-stretch">
          {(Object.entries(TICKET_TYPES) as [keyof typeof TICKET_TYPES, typeof TICKET_TYPES[keyof typeof TICKET_TYPES]][]).map(([key, ticket], index) => (
            <Card 
              key={key}
              className={`
                relative overflow-hidden animate-fade-up group
                transition-all duration-700 ease-out
                hover:-translate-y-3
                ${key === "profissional" 
                  ? "bg-gradient-to-b from-card via-card to-primary/5 border-primary/20 shadow-[0_8px_40px_-12px_hsl(var(--primary)/0.25)] hover:shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.35)] md:scale-105 z-10 sm:col-span-2 md:col-span-1" 
                  : key === "vip"
                  ? "bg-gradient-to-b from-card via-card to-amber-500/5 border-amber-400/30 shadow-[0_8px_40px_-12px_hsl(45deg_90%_50%/0.2)] hover:shadow-[0_20px_60px_-15px_hsl(45deg_90%_50%/0.3)]"
                  : "bg-gradient-to-b from-card to-muted/30 border-border/40 shadow-[0_4px_24px_-8px_hsl(var(--foreground)/0.08)] hover:shadow-[0_16px_48px_-12px_hsl(var(--foreground)/0.15)]"
                }
                rounded-3xl
              `}
              style={{ animationDelay: `${(index + 3) * 0.1}s` }}
            >
              {/* Shine effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-primary-foreground/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </div>

              {key === "profissional" && (
                <>
                  {/* Top gradient line */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-primary rounded-t-3xl" />
                  
                  {/* Popular badge */}
                  <div className="absolute top-6 right-6 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-primary/30 animate-pulse">
                    <Crown className="w-3.5 h-3.5" />
                    Mais Popular
                  </div>

                  {/* Glow effect */}
                  <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
                </>
              )}

              {key === "vip" && (
                <>
                  {/* Top gradient line - Golden */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-t-3xl" />
                  
                  {/* VIP badge */}
                  <div className="absolute top-6 right-6 bg-gradient-to-r from-amber-500 to-yellow-400 text-amber-950 text-xs font-bold px-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-amber-500/40">
                    <span className="text-base">👑</span>
                    Experiência VIP
                  </div>

                  {/* Golden glow effect */}
                  <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl" />
                </>
              )}

              <CardHeader className="text-center pb-6 sm:pb-8 pt-10 sm:pt-12 relative">
                {/* Icon background */}
                <div className={`w-14 sm:w-16 h-14 sm:h-16 mx-auto mb-4 sm:mb-6 rounded-2xl flex items-center justify-center ${
                  key === "profissional" 
                    ? "bg-gradient-to-br from-primary/20 to-accent/20" 
                    : key === "vip"
                    ? "bg-gradient-to-br from-amber-400/20 to-yellow-300/20"
                    : "bg-muted"
                }`}>
                  <span className={`text-xl sm:text-2xl font-bold ${key === "profissional" ? "text-primary" : key === "vip" ? "text-amber-500" : "text-muted-foreground"}`}>
                    {key === "estudante" ? "🎓" : key === "profissional" ? "⭐" : "👑"}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground">
                  {ticket.name}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed px-2">{ticket.description}</p>
                
                <div className="pt-6 sm:pt-8 pb-2">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-muted-foreground text-base sm:text-lg">R$</span>
                    <span className={`text-5xl sm:text-6xl font-bold tracking-tight ${
                      key === "profissional" 
                        ? "bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent" 
                        : key === "vip"
                        ? "bg-gradient-to-br from-amber-600 via-amber-500 to-yellow-400 bg-clip-text text-transparent"
                        : "text-foreground"
                    }`}>
                      {ticket.price}
                    </span>
                  </div>
                  <p className="text-muted-foreground/60 text-xs sm:text-sm mt-2">pagamento único</p>
                </div>
              </CardHeader>

              <CardContent className="pt-0 pb-8 sm:pb-10 px-4 sm:px-8">
                {/* Divider */}
                <div className={`h-px w-full mb-6 sm:mb-8 ${
                  key === "vip" 
                    ? "bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
                    : "bg-gradient-to-r from-transparent via-border to-transparent"
                }`} />
                
                <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10">
                  {features[key].map((feature, i) => (
                    <li 
                      key={i} 
                      className="flex items-start gap-3 sm:gap-4 text-xs sm:text-sm group/item"
                      style={{ animationDelay: `${(index * 0.1) + (i * 0.05)}s` }}
                    >
                      <div className={`w-5 sm:w-6 h-5 sm:h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                        key === "profissional"
                          ? "bg-primary/15 group-hover/item:bg-primary/25"
                          : key === "vip"
                          ? "bg-amber-400/15 group-hover/item:bg-amber-400/25"
                          : "bg-muted group-hover/item:bg-primary/10"
                      }`}>
                        <Check className={`w-3 sm:w-3.5 h-3 sm:h-3.5 ${
                          key === "profissional" 
                            ? "text-primary" 
                            : key === "vip"
                            ? "text-amber-500"
                            : "text-muted-foreground group-hover/item:text-primary"
                        } transition-colors duration-300`} />
                      </div>
                      <span className="text-muted-foreground group-hover/item:text-foreground transition-colors duration-300 pt-0.5">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  className={`w-full py-5 sm:py-7 text-sm sm:text-base font-semibold rounded-2xl transition-all duration-500 group/btn ${
                    key === "profissional" 
                      ? "bg-gradient-to-r from-primary via-primary to-accent hover:shadow-[0_8px_30px_-6px_hsl(var(--primary)/0.5)] hover:-translate-y-1" 
                      : key === "vip"
                      ? "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-amber-950 hover:shadow-[0_8px_30px_-6px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1"
                      : "hover:shadow-lg hover:-translate-y-1 hover:bg-primary hover:text-primary-foreground"
                  }`}
                  variant={key === "profissional" || key === "vip" ? "default" : "outline"}
                  onClick={() => handleSelect(key)}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {key === "vip" && <span>🎉</span>}
                    Selecionar
                  </span>
                </Button>
              </CardContent>

              {/* Bottom decorative element for VIP */}
              {key === "vip" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-b-3xl" />
              )}
            </Card>
          ))}
        </div>

        {/* Trust indicators */}
        <div 
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-muted-foreground/60 text-sm animate-fade-up"
          style={{ animationDelay: "0.6s" }}
        >
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            <span>Pagamento seguro</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            <span>Confirmação imediata</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-primary" />
            <span>Suporte dedicado</span>
          </div>
        </div>
      </div>
    </section>
  );
}
