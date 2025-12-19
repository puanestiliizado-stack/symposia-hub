import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check, Crown } from "lucide-react";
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
      
      <div className="container-custom relative">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span 
            className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up"
          >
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

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {(Object.entries(TICKET_TYPES) as [keyof typeof TICKET_TYPES, typeof TICKET_TYPES[keyof typeof TICKET_TYPES]][]).map(([key, ticket], index) => (
            <Card 
              key={key}
              className={`relative overflow-hidden animate-fade-up group transition-all duration-500 ${
                key === "profissional" 
                  ? "premium-card border-primary/30 shadow-xl lg:scale-105 z-10" 
                  : "premium-card border-0"
              }`}
              style={{ animationDelay: `${(index + 3) * 0.1}s` }}
            >
              {key === "profissional" && (
                <>
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                    <Crown className="w-3 h-3" />
                    Mais Popular
                  </div>
                </>
              )}
              <CardHeader className="text-center pb-6 pt-10">
                <h3 className="font-display text-2xl font-semibold text-foreground">
                  {ticket.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-2">{ticket.description}</p>
                <div className="pt-6">
                  <span className="text-5xl font-bold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                    R$ {ticket.price}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-0 pb-10">
                <div className="section-divider mb-8" />
                <ul className="space-y-4 mb-10">
                  {features[key].map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm group/item">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover/item:bg-primary/20 transition-colors duration-300">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-muted-foreground group-hover/item:text-foreground transition-colors duration-300">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className={`w-full py-6 text-base font-semibold rounded-xl transition-all duration-500 ${
                    key === "profissional" 
                      ? "bg-gradient-to-r from-primary to-accent hover:shadow-xl hover:-translate-y-1" 
                      : "hover:shadow-lg hover:-translate-y-1"
                  }`}
                  variant={key === "profissional" ? "default" : "outline"}
                  onClick={() => onSelect(key)}
                >
                  Selecionar
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
