import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Crown, Sparkles } from "lucide-react";
import { TICKET_TYPES } from "@/lib/constants";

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

export function TicketsSection({ onSelect }: TicketsSectionProps) {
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

        <div className="grid md:grid-cols-3 gap-8 lg:gap-10 max-w-6xl mx-auto items-stretch">
          {(Object.entries(TICKET_TYPES) as [keyof typeof TICKET_TYPES, typeof TICKET_TYPES[keyof typeof TICKET_TYPES]][]).map(([key, ticket], index) => (
            <Card 
              key={key}
              className={`
                relative overflow-hidden animate-fade-up group
                transition-all duration-700 ease-out
                hover:-translate-y-3
                ${key === "profissional" 
                  ? "bg-gradient-to-b from-card via-card to-primary/5 border-primary/20 shadow-[0_8px_40px_-12px_hsl(var(--primary)/0.25)] hover:shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.35)] lg:scale-105 z-10" 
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

              <CardHeader className="text-center pb-8 pt-12 relative">
                {/* Icon background */}
                <div className={`w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center ${
                  key === "profissional" 
                    ? "bg-gradient-to-br from-primary/20 to-accent/20" 
                    : "bg-muted"
                }`}>
                  <span className={`text-2xl font-bold ${key === "profissional" ? "text-primary" : "text-muted-foreground"}`}>
                    {key === "estudante" ? "🎓" : key === "profissional" ? "⭐" : "👑"}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-semibold text-foreground">
                  {ticket.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{ticket.description}</p>
                
                <div className="pt-8 pb-2">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-muted-foreground text-lg">R$</span>
                    <span className={`text-6xl font-bold tracking-tight ${
                      key === "profissional" 
                        ? "bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent" 
                        : "text-foreground"
                    }`}>
                      {ticket.price}
                    </span>
                  </div>
                  <p className="text-muted-foreground/60 text-sm mt-2">pagamento único</p>
                </div>
              </CardHeader>

              <CardContent className="pt-0 pb-10 px-8">
                {/* Divider */}
                <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent mb-8" />
                
                <ul className="space-y-4 mb-10">
                  {features[key].map((feature, i) => (
                    <li 
                      key={i} 
                      className="flex items-start gap-4 text-sm group/item"
                      style={{ animationDelay: `${(index * 0.1) + (i * 0.05)}s` }}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                        key === "profissional"
                          ? "bg-primary/15 group-hover/item:bg-primary/25"
                          : "bg-muted group-hover/item:bg-primary/10"
                      }`}>
                        <Check className={`w-3.5 h-3.5 ${key === "profissional" ? "text-primary" : "text-muted-foreground group-hover/item:text-primary"} transition-colors duration-300`} />
                      </div>
                      <span className="text-muted-foreground group-hover/item:text-foreground transition-colors duration-300 pt-0.5">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button 
                  className={`w-full py-7 text-base font-semibold rounded-2xl transition-all duration-500 group/btn ${
                    key === "profissional" 
                      ? "bg-gradient-to-r from-primary via-primary to-accent hover:shadow-[0_8px_30px_-6px_hsl(var(--primary)/0.5)] hover:-translate-y-1" 
                      : "hover:shadow-lg hover:-translate-y-1 hover:bg-primary hover:text-primary-foreground"
                  }`}
                  variant={key === "profissional" ? "default" : "outline"}
                  onClick={() => onSelect(key)}
                >
                  <span className="relative z-10">Selecionar</span>
                  {key === "profissional" && (
                    <div className="absolute inset-0 bg-gradient-to-r from-accent via-primary to-accent opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500 rounded-2xl" />
                  )}
                </Button>
              </CardContent>

              {/* Bottom decorative element for VIP */}
              {key === "vip" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 rounded-b-3xl opacity-50" />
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
