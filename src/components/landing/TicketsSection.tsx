import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Sparkles, MessageCircle, Zap, Flame } from "lucide-react";
import { TICKET_TYPES } from "@/lib/constants";
import type { LotInfo } from "@/hooks/useLotInfo";
import { useEventDateRules } from "@/hooks/useEventDateRules";
import { useFlashOffer, FLASH_OFFER_PRICE, FLASH_OFFER_COUPONS } from "@/hooks/useFlashOffer";

interface TicketsSectionProps {
  onSelect: (type: keyof typeof TICKET_TYPES, couponCode?: string) => void;
  onGroupSelect: () => void;
  lotInfo: LotInfo;
}

const features = {
  estudante: ["Kit participante", "Certificado de 8h", "Acesso a todas as palestras", "Coffee break", "Networking exclusivo", "Roda de conversa familiar"],
  vip: ["Kit participante", "Certificado de 8h", "Acesso a todas as palestras", "Coffee break", "Networking exclusivo", "Roda de conversa familiar"],
  grupo: ["Condições especiais", "Certificado de 8h para todos", "Acesso a todas as palestras", "Coffee break", "Atendimento personalizado", "Cupons exclusivos"],
};

type TicketKey = "estudante" | "vip" | "grupo";

const ticketConfig: { key: TicketKey; name: string; description: string; emoji: string; }[] = [
  { key: "estudante", name: "Ingresso Estudante", description: "Valor promocional especial disponível hoje para estudantes também.", emoji: "🎓" },
  { key: "vip", name: "Ingresso Geral", description: "Acesso completo ao evento com condição promocional válida hoje.", emoji: "👑" },
  { key: "grupo", name: "Grupo (5+)", description: "Condições especiais para inscrições em grupo", emoji: "👥" },
];

function pad(n: number) { return String(n).padStart(2, "0"); }

function CountdownBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative bg-gradient-to-b from-zinc-900 to-zinc-800 text-white rounded-xl px-3 sm:px-5 py-3 sm:py-4 min-w-[60px] sm:min-w-[80px] shadow-lg border border-amber-500/20">
        <span className="font-mono text-3xl sm:text-5xl font-bold tabular-nums tracking-tight bg-gradient-to-b from-amber-200 to-amber-400 bg-clip-text text-transparent">
          {pad(value)}
        </span>
      </div>
      <span className="text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground mt-2 font-semibold">{label}</span>
    </div>
  );
}

export function TicketsSection({ onSelect, onGroupSelect, lotInfo }: TicketsSectionProps) {
  const { isPriceUpdated, unifiedPrice } = useEventDateRules();
  const flash = useFlashOffer();

  const getOriginalPrice = (key: TicketKey) => {
    if (key === "grupo") return 0;
    if (isPriceUpdated) return unifiedPrice;
    return key === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice;
  };

  const getDisplayPrice = (key: TicketKey) => {
    if (key === "grupo") return 0;
    return flash.active ? FLASH_OFFER_PRICE : getOriginalPrice(key);
  };

  const handleClick = (key: TicketKey) => {
    if (key === "grupo") return onGroupSelect();
    const coupon = flash.active ? FLASH_OFFER_COUPONS[key as "estudante" | "vip"] : undefined;
    onSelect(key as keyof typeof TICKET_TYPES, coupon);
  };

  return (
    <section id="ingressos" className="section-padding relative overflow-hidden">
      {/* Background com tom de urgência quando ativo */}
      <div className={`absolute inset-0 transition-colors duration-1000 ${
        flash.active
          ? "bg-gradient-to-b from-amber-50/40 via-background to-background dark:from-amber-950/20"
          : "bg-gradient-to-b from-background via-muted/20 to-background"
      }`} />
      {flash.active && (
        <>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        </>
      )}

      <div className="container-custom relative">
        {/* Header com selo OFERTA-RELÂMPAGO */}
        <div className="text-center mb-10 sm:mb-12 max-w-3xl mx-auto">
          {flash.active ? (
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 text-white px-5 py-2 rounded-full text-xs sm:text-sm font-bold uppercase tracking-widest shadow-lg shadow-red-500/30 animate-pulse mb-4">
              <Zap className="w-4 h-4 fill-current" />
              Oferta-Relâmpago
              <Zap className="w-4 h-4 fill-current" />
            </div>
          ) : (
            <span className="text-primary font-medium text-sm uppercase tracking-widest inline-flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4" /> Investimento
            </span>
          )}

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            {flash.active ? (
              <>Somente hoje: garanta seu ingresso por apenas{" "}
                <span className="bg-gradient-to-br from-red-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">R$ 127,90</span>
              </>
            ) : "Ingressos"}
          </h2>

          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-3">
            {flash.active
              ? "Uma condição especial por tempo limitado para confirmar sua participação no II Simpósio Piauiense de TEA & TDAH."
              : "Escolha a categoria que melhor se adapta às suas necessidades."}
          </p>

          {flash.active && (
            <p className="text-foreground/80 text-sm sm:text-base font-medium">
              Estudante ou ingresso geral: hoje ambos estão disponíveis pelo mesmo valor promocional.
            </p>
          )}

          {/* Countdown */}
          {flash.active && (
            <div className="mt-8 flex flex-col items-center">
              <p className="text-xs sm:text-sm uppercase tracking-widest text-muted-foreground font-semibold mb-3 flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-500" />
                Esta condição especial termina em
                <Flame className="w-4 h-4 text-red-500" />
              </p>
              <div className="flex items-center gap-2 sm:gap-3">
                <CountdownBox value={flash.hours} label="Horas" />
                <span className="text-2xl sm:text-4xl font-bold text-amber-500/60">:</span>
                <CountdownBox value={flash.minutes} label="Min" />
                <span className="text-2xl sm:text-4xl font-bold text-amber-500/60">:</span>
                <CountdownBox value={flash.seconds} label="Seg" />
              </div>
            </div>
          )}

          <div className="mt-6 inline-flex items-center gap-2 bg-amber-500/10 text-amber-700 dark:text-amber-400 px-5 py-2.5 rounded-full text-sm font-semibold">
            🍎 Obrigatório: 1kg de alimento não perecível
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
          {ticketConfig.map((ticket) => {
            const isGrupo = ticket.key === "grupo";
            const isPromo = !isGrupo && flash.active;
            const original = getOriginalPrice(ticket.key);
            const display = getDisplayPrice(ticket.key);

            return (
              <Card
                key={ticket.key}
                className={`relative overflow-hidden group transition-all duration-500 hover:-translate-y-2 rounded-3xl ${
                  isPromo
                    ? "bg-gradient-to-b from-card via-card to-amber-500/10 border-2 border-amber-400/60 shadow-[0_12px_50px_-12px_hsl(38deg_92%_50%/0.4)] hover:shadow-[0_20px_60px_-12px_hsl(38deg_92%_50%/0.55)] ring-1 ring-amber-400/30"
                    : isGrupo
                      ? "bg-gradient-to-b from-card to-emerald-500/5 border-emerald-400/30"
                      : "bg-gradient-to-b from-card to-muted/30 border-border/40"
                }`}
              >
                {isPromo && (
                  <>
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-orange-400 to-amber-400" />
                    <div className="absolute top-3 right-3 z-10">
                      <span className="inline-flex items-center gap-1 bg-gradient-to-r from-red-600 to-orange-500 text-white text-[10px] sm:text-xs font-bold uppercase px-2.5 py-1 rounded-full shadow-md">
                        <Zap className="w-3 h-3 fill-current" /> Hoje
                      </span>
                    </div>
                  </>
                )}
                {isGrupo && (
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-emerald-300 to-emerald-400" />
                )}

                <CardHeader className="text-center pb-4 sm:pb-6 pt-8 sm:pt-10 relative">
                  <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                    isPromo ? "bg-gradient-to-br from-amber-400/30 to-orange-400/20" : isGrupo ? "bg-emerald-400/20" : "bg-muted"
                  }`}>
                    <span className="text-2xl">{ticket.emoji}</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground">{ticket.name}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed px-2">{ticket.description}</p>

                  <div className="pt-6 pb-2">
                    {isGrupo ? (
                      <span className="text-xl sm:text-2xl font-bold text-emerald-600">Sob consulta</span>
                    ) : (
                      <>
                        {isPromo && (
                          <div className="text-muted-foreground/70 text-sm line-through mb-1">
                            De R$ {original.toFixed(2).replace(".", ",")}
                          </div>
                        )}
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-muted-foreground text-base sm:text-lg">R$</span>
                          <span className={`text-5xl sm:text-6xl font-bold tracking-tight ${
                            isPromo
                              ? "bg-gradient-to-br from-red-600 via-orange-500 to-amber-500 bg-clip-text text-transparent"
                              : "text-foreground"
                          }`}>
                            {display.toFixed(2).replace(".", ",")}
                          </span>
                        </div>
                        <p className="text-muted-foreground/60 text-xs mt-1">
                          {isPromo ? "valor promocional de hoje" : "pagamento único"}
                        </p>
                      </>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-0 pb-8 px-5 sm:px-7">
                  <div className={`h-px w-full mb-6 ${isPromo ? "bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" : "bg-gradient-to-r from-transparent via-border to-transparent"}`} />
                  <ul className="space-y-3 mb-7">
                    {features[ticket.key].map((f, i) => (
                      <li key={i} className="flex items-start gap-3 text-xs sm:text-sm">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isPromo ? "bg-amber-400/20" : isGrupo ? "bg-emerald-400/15" : "bg-muted"
                        }`}>
                          <Check className={`w-3 h-3 ${isPromo ? "text-amber-600" : isGrupo ? "text-emerald-500" : "text-muted-foreground"}`} />
                        </div>
                        <span className="text-muted-foreground pt-0.5">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleClick(ticket.key)}
                    className={`w-full py-5 sm:py-6 text-sm sm:text-base font-bold rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                      isPromo
                        ? "bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 text-white hover:shadow-[0_10px_30px_-8px_hsl(20deg_90%_50%/0.6)] hover:-translate-y-0.5 hover:brightness-110"
                        : isGrupo
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "border-2 border-border hover:border-primary hover:bg-primary hover:text-primary-foreground"
                    }`}
                  >
                    {isGrupo ? (<><MessageCircle className="w-4 h-4" /> Solicitar inscrição em grupo</>) : isPromo ? (<><Zap className="w-4 h-4 fill-current" /> Garantir agora</>) : "Quero participar"}
                  </button>

                  {ticket.key === "estudante" && isPromo && (
                    <p className="text-[10px] text-center text-muted-foreground/70 mt-3 italic">
                      Necessária comprovação estudantil válida.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {flash.active && (
          <p className="mt-8 text-center text-sm sm:text-base text-foreground/80 font-medium max-w-2xl mx-auto">
            Garanta agora sua participação com a condição promocional de hoje.
          </p>
        )}

        <p className="mt-4 text-center text-xs text-muted-foreground/70 max-w-xl mx-auto">
          {flash.active
            ? "Oferta válida durante a contagem regressiva ou enquanto a condição promocional estiver ativa."
            : "Cupons válidos somente para grupos. Entre em contato com o suporte."}
        </p>
      </div>
    </section>
  );
}
