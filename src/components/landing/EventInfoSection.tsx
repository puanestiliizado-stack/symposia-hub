import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Gift, Heart } from "lucide-react";
import { EVENT_DATA } from "@/lib/constants";

export function EventInfoSection() {
  const infoItems = [
    { icon: Calendar, label: "Data", value: EVENT_DATA.date },
    { icon: Clock, label: "Horário", value: EVENT_DATA.time },
    { icon: MapPin, label: "Local", value: EVENT_DATA.location },
    { icon: Heart, label: "Especial", value: "Roda de conversa familiar" },
    { icon: Gift, label: "Solidariedade", value: EVENT_DATA.foodDonation },
  ];

  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/30 via-secondary/50 to-secondary/30" />
      
      <div className="container-custom relative">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span 
            className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up"
          >
            Detalhes
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Informações do Evento
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 max-w-6xl mx-auto">
          {infoItems.map((item, index) => (
            <Card 
              key={index} 
              className="premium-card border-0 animate-fade-up group"
              style={{ animationDelay: `${(index + 2) * 0.1}s` }}
            >
              <CardContent className="p-4 sm:p-6 lg:p-8 text-center">
                <div className="icon-container w-12 sm:w-14 lg:w-16 h-12 sm:h-14 lg:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-5 transition-transform duration-500 group-hover:scale-110">
                  <item.icon className="w-5 sm:w-6 lg:w-7 h-5 sm:h-6 lg:h-7 text-primary" />
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1 sm:mb-2 uppercase tracking-wider font-medium">{item.label}</p>
                <p className="font-semibold text-foreground text-sm sm:text-base lg:text-lg leading-tight">{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div 
          className="mt-12 text-center animate-fade-up p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/30 max-w-2xl mx-auto"
          style={{ animationDelay: "0.6s" }}
        >
          <p className="text-muted-foreground">
            <Gift className="w-5 h-5 inline-block mr-2 text-primary" />
            <strong className="text-foreground">Ação Solidária:</strong> Traga {EVENT_DATA.foodDonation} e ajude quem precisa!
          </p>
        </div>
      </div>
    </section>
  );
}
