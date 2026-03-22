import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Crown, Sparkles } from "lucide-react";
import { TICKET_TYPES } from "@/lib/constants";
import confetti from "canvas-confetti";

interface LotInfo {
  lot: number;
  vipPrice: number;
  estudantePrice: number;
  remainingInLot: number;
  soldOut: boolean;
}

interface TicketsSectionProps {
  onSelect: (type: keyof typeof TICKET_TYPES) => void;
  lotInfo: LotInfo;
}

const features = {
  estudante: [
    "Kit participante",
    "Certificado de 8h",
    "Acesso a todas as palestras",
    "Coffee break",
    "Networking exclusivo",
    "Roda de conversa familiar",
  ],
  vip: [
    "Kit participante",
    "Certificado de 8h",
    "Acesso a todas as palestras",
    "Coffee break",
    "Networking exclusivo",
    "Roda de conversa familiar",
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

export function TicketsSection({ onSelect, lotInfo }: TicketsSectionProps) {
  const handleSelect = (key: keyof typeof TICKET_TYPES) => {
    triggerVIPConfetti();
    onSelect(key);
  };

  return (
    <section id="ingressos" className="section-padding relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      
      <div className="container-custom relative">
        <div className="text-center mb-10 sm:mb-20 max-w-3xl mx-auto">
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
          <div 
            className="mt-4 inline-flex items-center gap-2 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-5 py-2.5 rounded-full text-sm font-semibold animate-fade-up"
            style={{ animationDelay: "0.3s" }}
          >
            🍎 Obrigatório: 1kg de alimento não perecível
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 max-w-4xl mx-auto items-stretch">
          {(Object.entries(TICKET_TYPES) as [keyof typeof TICKET_TYPES, typeof TICKET_TYPES[keyof typeof TICKET_TYPES]][]).map(([key, ticket], index) => (
            <Card 
              key={key}
              className={`
                relative overflow-hidden animate-fade-up group
                transition-all duration-700 ease-out
                hover:-translate-y-3
                ${key === "vip"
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

              {key === "vip" && (
                <>
                  {/* Top gradient line - Golden */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-t-3xl" />

                  {/* Golden glow effect */}
                  <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl" />
                </>
              )}

              <CardHeader className="text-center pb-6 sm:pb-8 pt-10 sm:pt-12 relative">
                {/* Icon background */}
                <div className={`w-14 sm:w-16 h-14 sm:h-16 mx-auto mb-4 sm:mb-6 rounded-2xl flex items-center justify-center ${
                  key === "vip"
                    ? "bg-gradient-to-br from-amber-400/20 to-yellow-300/20"
                    : "bg-muted"
                }`}>
                  <span className={`text-xl sm:text-2xl font-bold ${key === "vip" ? "text-amber-500" : "text-muted-foreground"}`}>
                    {key === "estudante" ? "🎓" : "👑"}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground">
                  {ticket.name}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed px-2">{ticket.description}</p>
                
                {/* Lot indicator */}
                <div className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mx-auto ${
                  key === "vip"
                    ? "bg-amber-400/15 text-amber-600"
                    : "bg-primary/10 text-primary"
                }`}>
                  Lote {lotInfo.lot}
                </div>

                <div className="pt-6 sm:pt-8 pb-2">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-muted-foreground text-base sm:text-lg">R$</span>
                    <span className={`text-4xl sm:text-5xl font-bold tracking-tight ${
                      key === "vip"
                        ? "bg-gradient-to-br from-amber-600 via-amber-500 to-yellow-400 bg-clip-text text-transparent"
                        : "text-foreground"
                    }`}>
                      {(() => {
                        const price = key === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice;
                        return price.toFixed(2).replace('.', ',');
                      })()}
                    </span>
                  </div>
                  {key === "vip" && (
                    <div className="mt-3 inline-flex items-center gap-2 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-full text-sm font-bold animate-pulse">
                      <span>💰</span> 15% OFF no PIX
                    </div>
                  )}
                  <p className="text-muted-foreground/60 text-xs sm:text-sm mt-2 pb-1">pagamento único</p>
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
                        key === "vip"
                          ? "bg-amber-400/15 group-hover/item:bg-amber-400/25"
                          : "bg-muted group-hover/item:bg-primary/10"
                      }`}>
                        <Check className={`w-3 sm:w-3.5 h-3 sm:h-3.5 ${
                          key === "vip"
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
                    key === "vip"
                      ? "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-amber-950 hover:shadow-[0_8px_30px_-6px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1"
                      : "hover:shadow-lg hover:-translate-y-1 hover:bg-primary hover:text-primary-foreground"
                  }`}
                  variant={key === "vip" ? "default" : "outline"}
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

        {/* PIX Promo Banner */}
        <div 
          className="mt-10 max-w-2xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          <div className="bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-green-500/10 border border-green-500/20 rounded-2xl p-5 sm:p-6 text-center">
            <p className="text-base sm:text-lg font-bold text-foreground mb-1">
              💰 15% OFF no PIX — somente até 25/03!
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Aproveite o desconto exclusivo pagando via PIX. Promoção por tempo limitado!
            </p>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                "🧠 II Simpósio TEA & TDAH — 15% OFF no PIX! Aproveite até 25/03. Inscreva-se: " + window.location.origin
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Enviar no WhatsApp
            </a>
          </div>
        </div>

        {/* Trust indicators */}
        <div 
          className="mt-10 flex flex-wrap items-center justify-center gap-8 text-muted-foreground/60 text-sm animate-fade-up"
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
