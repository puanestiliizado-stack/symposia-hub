import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Sparkles, Users, MessageCircle, Clock } from "lucide-react";
import { TICKET_TYPES } from "@/lib/constants";
import type { LotInfo } from "@/hooks/useLotInfo";
import { usePixPromoCountdown } from "@/hooks/usePixPromoCountdown";

interface TicketsSectionProps {
  onSelect: (type: keyof typeof TICKET_TYPES) => void;
  onGroupSelect: () => void;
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
  grupo: [
    "Condições especiais",
    "Certificado de 8h para todos",
    "Acesso a todas as palestras",
    "Coffee break",
    "Atendimento personalizado",
    "Cupons exclusivos",
  ],
};

type TicketKey = "estudante" | "vip" | "grupo";

const ticketConfig: { key: TicketKey; name: string; description: string; emoji: string; }[] = [
  { key: "estudante", name: "Estudante", description: "Para estudantes com carteirinha válida", emoji: "🎓" },
  { key: "vip", name: "Geral", description: "Acesso completo ao evento com certificado e kit", emoji: "👑" },
  { key: "grupo", name: "Grupo", description: "Condições especiais para inscrições em grupo", emoji: "👥" },
];

export function TicketsSection({ onSelect, onGroupSelect, lotInfo }: TicketsSectionProps) {
  const pixPromo = usePixPromoCountdown();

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
            className="mt-4 inline-flex flex-col sm:flex-row items-center gap-2 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-5 py-2.5 rounded-full text-sm font-bold animate-fade-up"
            style={{ animationDelay: "0.25s" }}
          >
            <span>🔥 15% OFF no PIX</span>
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono tabular-nums">
              <Clock className="w-3 h-3" />
              Acaba em {pixPromo.label}
            </span>
          </div>
          <div 
            className="mt-3 inline-flex items-center gap-2 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-5 py-2.5 rounded-full text-sm font-semibold animate-fade-up"
            style={{ animationDelay: "0.3s" }}
          >
            🍎 Obrigatório: 1kg de alimento não perecível
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
          {ticketConfig.map((ticket, index) => {
            const isGrupo = ticket.key === "grupo";
            const isVip = ticket.key === "vip";
            
            return (
              <Card 
                key={ticket.key}
                className={`
                  relative overflow-hidden animate-fade-up group
                  transition-all duration-700 ease-out
                  hover:-translate-y-3
                  ${isVip
                    ? "bg-gradient-to-b from-card via-card to-amber-500/5 border-amber-400/30 shadow-[0_8px_40px_-12px_hsl(45deg_90%_50%/0.2)] hover:shadow-[0_20px_60px_-15px_hsl(45deg_90%_50%/0.3)]"
                    : isGrupo
                      ? "bg-gradient-to-b from-card via-card to-emerald-500/5 border-emerald-400/30 shadow-[0_4px_24px_-8px_hsl(var(--foreground)/0.08)] hover:shadow-[0_16px_48px_-12px_hsl(var(--foreground)/0.15)]"
                      : "bg-gradient-to-b from-card to-muted/30 border-border/40 shadow-[0_4px_24px_-8px_hsl(var(--foreground)/0.08)] hover:shadow-[0_16px_48px_-12px_hsl(var(--foreground)/0.15)]"
                  }
                  rounded-3xl
                `}
                style={{ animationDelay: `${(index + 3) * 0.1}s` }}
              >
                {/* Shine effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-primary-foreground/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                </div>

                {isVip && (
                  <>
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-t-3xl" />
                    <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-400/20 rounded-full blur-3xl" />
                  </>
                )}

                {isGrupo && (
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-emerald-300 to-emerald-400 rounded-t-3xl" />
                )}

                <CardHeader className="text-center pb-6 sm:pb-8 pt-10 sm:pt-12 relative">
                  <div className={`w-14 sm:w-16 h-14 sm:h-16 mx-auto mb-4 sm:mb-6 rounded-2xl flex items-center justify-center ${
                    isVip
                      ? "bg-gradient-to-br from-amber-400/20 to-yellow-300/20"
                      : isGrupo
                        ? "bg-gradient-to-br from-emerald-400/20 to-emerald-300/20"
                        : "bg-muted"
                  }`}>
                    <span className={`text-xl sm:text-2xl font-bold ${
                      isVip ? "text-amber-500" : isGrupo ? "text-emerald-500" : "text-muted-foreground"
                    }`}>
                      {ticket.emoji}
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground">
                    {ticket.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed px-2">{ticket.description}</p>

                  <div className="pt-6 sm:pt-8 pb-2">
                    {isGrupo ? (
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-xl sm:text-2xl font-bold text-emerald-600">
                          Sob consulta
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-muted-foreground text-base sm:text-lg">R$</span>
                        <span className={`text-4xl sm:text-5xl font-bold tracking-tight ${
                          isVip
                            ? "bg-gradient-to-br from-amber-600 via-amber-500 to-yellow-400 bg-clip-text text-transparent"
                            : "text-foreground"
                        }`}>
                          {(ticket.key === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    )}
                    {!isGrupo && (
                      <p className="text-emerald-600 dark:text-emerald-400 text-xs font-bold mt-1">
                        15% OFF no PIX esta semana
                      </p>
                    )}
                    <p className="text-muted-foreground/60 text-xs sm:text-sm mt-1 pb-1">
                      {isGrupo ? "condições personalizadas" : "pagamento único"}
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="pt-0 pb-8 sm:pb-10 px-4 sm:px-8">
                  <div className={`h-px w-full mb-6 sm:mb-8 ${
                    isVip 
                      ? "bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
                      : isGrupo
                        ? "bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
                        : "bg-gradient-to-r from-transparent via-border to-transparent"
                  }`} />
                  
                  <ul className="space-y-3 sm:space-y-4 mb-8 sm:mb-10">
                    {features[ticket.key].map((feature, i) => (
                      <li 
                        key={i} 
                        className="flex items-start gap-3 sm:gap-4 text-xs sm:text-sm group/item"
                      >
                        <div className={`w-5 sm:w-6 h-5 sm:h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                          isVip
                            ? "bg-amber-400/15 group-hover/item:bg-amber-400/25"
                            : isGrupo
                              ? "bg-emerald-400/15 group-hover/item:bg-emerald-400/25"
                              : "bg-muted group-hover/item:bg-primary/10"
                        }`}>
                          <Check className={`w-3 sm:w-3.5 h-3 sm:h-3.5 ${
                            isVip
                              ? "text-amber-500"
                              : isGrupo
                                ? "text-emerald-500"
                                : "text-muted-foreground group-hover/item:text-primary"
                          } transition-colors duration-300`} />
                        </div>
                        <span className="text-muted-foreground group-hover/item:text-foreground transition-colors duration-300 pt-0.5">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => isGrupo ? onGroupSelect() : onSelect(ticket.key as keyof typeof TICKET_TYPES)}
                    className={`w-full py-5 sm:py-7 text-sm sm:text-base font-semibold rounded-2xl transition-all duration-500 flex items-center justify-center gap-2 cursor-pointer ${
                      isVip
                        ? "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-amber-950 hover:shadow-[0_8px_30px_-6px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1"
                        : isGrupo
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-lg hover:-translate-y-1"
                          : "border-2 border-border hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:-translate-y-1"
                    }`}
                  >
                    {isGrupo ? (
                      <>
                        <MessageCircle className="w-4 h-4" />
                        Solicitar inscrição em grupo
                      </>
                    ) : isVip ? (
                      "🎉 Quero garantir minha vaga"
                    ) : (
                      "Quero participar do simpósio"
                    )}
                  </button>
                </CardContent>

                {isVip && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-b-3xl" />
                )}
                {isGrupo && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-emerald-300 to-emerald-400 rounded-b-3xl" />
                )}
              </Card>
            );
          })}
        </div>

        {/* Coupon note */}
        <div 
          className="mt-10 max-w-2xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          <p className="text-center text-sm text-muted-foreground">
            Cupons válidos somente para grupos. Entre em contato com o suporte.
          </p>
          <p className="text-sm text-muted-foreground/70 mt-2">
            Inscrições em grupo recebem atendimento pelo suporte e cupom exclusivo para finalização individual.
          </p>
        </div>

        {/* Trust indicators */}
        <div 
          className="mt-8 flex flex-wrap items-center justify-center gap-8 text-muted-foreground/60 text-sm animate-fade-up"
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
