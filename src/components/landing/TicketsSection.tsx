import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Check } from "lucide-react";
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
    <section id="ingressos" className="section-padding">
      <div className="container-custom">
        <div className="text-center mb-12 animate-fade-up">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ingressos
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Escolha a categoria que melhor se adapta às suas necessidades.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {(Object.entries(TICKET_TYPES) as [keyof typeof TICKET_TYPES, typeof TICKET_TYPES[keyof typeof TICKET_TYPES]][]).map(([key, ticket], index) => (
            <Card 
              key={key}
              className={`relative overflow-hidden hover-lift animate-fade-up ${
                key === "profissional" ? "border-primary shadow-lg scale-105" : "border-border/50"
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {key === "profissional" && (
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-bl-lg">
                  Mais Popular
                </div>
              )}
              <CardHeader className="text-center pb-4">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  {ticket.name}
                </h3>
                <p className="text-sm text-muted-foreground">{ticket.description}</p>
                <div className="pt-4">
                  <span className="text-4xl font-bold text-foreground">
                    R$ {ticket.price}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-3 mb-6">
                  {features[key].map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full"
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