import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Sparkles } from "lucide-react";
import { TICKET_TYPES } from "@/lib/constants";

const PURCHASE_URL = "https://simpósio-piteaetdah.com.br";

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

export function TicketsSection({ onSelect, lotInfo }: TicketsSectionProps) {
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
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-t-3xl" />
                  <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl" />
                </>
              )}

              <CardHeader className="text-center pb-6 sm:pb-8 pt-10 sm:pt-12 relative">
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

                <a
                  href={PURCHASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full py-5 sm:py-7 text-sm sm:text-base font-semibold rounded-2xl transition-all duration-500 flex items-center justify-center gap-2 ${
                    key === "vip"
                      ? "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-amber-950 hover:shadow-[0_8px_30px_-6px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1"
                      : "border-2 border-border hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:-translate-y-1"
                  }`}
                >
                  {key === "vip" ? "🎉 Quero garantir minha vaga" : "Quero participar do simpósio"}
                </a>
              </CardContent>

              {key === "vip" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-b-3xl" />
              )}
            </Card>
          ))}
        </div>

        {/* PIX Promo Banner - only for Geral */}
        <div 
          className="mt-10 max-w-2xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          <div className="bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-green-500/10 border border-green-500/20 rounded-2xl p-5 sm:p-6 text-center">
            <p className="text-base sm:text-lg font-bold text-foreground mb-1">
              💰 15% OFF no PIX — somente para Público Geral
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Aproveite o desconto exclusivo pagando via PIX na categoria Geral.
            </p>
            <a
              href={PURCHASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 py-3 rounded-xl transition-colors text-sm shadow-lg"
            >
              Quero aproveitar essa oportunidade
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
