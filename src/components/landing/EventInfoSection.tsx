import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Gift } from "lucide-react";
import { EVENT_DATA } from "@/lib/constants";

export function EventInfoSection() {
  const infoItems = [
    { icon: Calendar, label: "Data", value: EVENT_DATA.date },
    { icon: Clock, label: "Horário", value: EVENT_DATA.time },
    { icon: MapPin, label: "Local", value: EVENT_DATA.location },
    { icon: Gift, label: "Solidariedade", value: EVENT_DATA.foodDonation },
  ];

  return (
    <section className="section-padding bg-secondary/50">
      <div className="container-custom">
        <div className="text-center mb-12 animate-fade-up">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Informações do Evento
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {infoItems.map((item, index) => (
            <Card 
              key={index} 
              className="border-border/50 bg-card animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">{item.label}</p>
                <p className="font-semibold text-foreground">{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center animate-fade-up" style={{ animationDelay: "0.4s" }}>
          <p className="text-muted-foreground">
            <strong className="text-foreground">Ação Solidária:</strong> Traga {EVENT_DATA.foodDonation} e ajude quem precisa!
          </p>
        </div>
      </div>
    </section>
  );
}