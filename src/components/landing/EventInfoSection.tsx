import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Gift, Heart, Users, Target, Sparkles } from "lucide-react";
import { EVENT_DATA } from "@/lib/constants";

export function EventInfoSection() {
  const infoItems = [
    { icon: Calendar, label: "Data", value: EVENT_DATA.date },
    { icon: Clock, label: "Horário", value: EVENT_DATA.time },
    { icon: MapPin, label: "Local", value: EVENT_DATA.location },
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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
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

        {/* Roda de Escuta e Apoio Familiar */}
        <div 
          className="mt-16 max-w-5xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-br from-card via-card to-primary/5">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 lg:grid-cols-5">
                {/* Content */}
                <div className="lg:col-span-3 p-6 sm:p-8 lg:p-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Heart className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-primary font-semibold uppercase tracking-widest">Ação Especial</p>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                        Roda de Escuta e Apoio Familiar
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-500/10 text-green-600 text-xs font-bold">
                      <Sparkles className="w-3 h-3" />
                      GRATUITO
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
                      <Users className="w-3 h-3" />
                      APENAS 50 VAGAS
                    </div>
                  </div>

                  <p className="text-muted-foreground leading-relaxed mb-6">
                    Rodas de conversa conduzidas por psicólogos e terapeutas ocupacionais, 
                    voltadas a famílias de baixa renda com pessoas com TEA e TDAH. 
                    <strong className="text-foreground">Necessária apresentação do Cadúnico.</strong>
                  </p>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Target className="w-4 h-4 text-primary mt-1 shrink-0" />
                      <div>
                        <p className="font-semibold text-foreground text-sm">Objetivo</p>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          Oferecer acolhimento emocional, orientação prática e troca de experiências, 
                          fortalecendo redes de apoio familiar gratuito.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-primary mt-1 shrink-0" />
                      <div>
                        <p className="font-semibold text-foreground text-sm">Execução</p>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          Sessões de 1h30 durante o evento, com agendamento prévio e espaço reservado para conforto.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Users className="w-4 h-4 text-primary mt-1 shrink-0" />
                      <div>
                        <p className="font-semibold text-foreground text-sm">Impacto Esperado</p>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          Atendimento de até 50 famílias (1 pessoa por família); fortalecimento da rede local de apoio.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Speakers Photos */}
                <div className="lg:col-span-2 bg-gradient-to-br from-primary/5 to-primary/10 p-6 sm:p-8 flex flex-col items-center justify-center gap-6">
                  <p className="text-xs text-primary font-semibold uppercase tracking-widest mb-2">Conduzido por</p>
                  
                  <div className="flex flex-row lg:flex-col gap-6 items-center">
                    <div className="text-center group">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden mx-auto mb-3 shadow-lg transition-transform duration-500 group-hover:scale-105">
                        <img 
                          src="/images/samara-barros.jpeg" 
                          alt="Samara Barros" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-semibold text-foreground text-sm">Samara Barros</p>
                      <p className="text-xs text-muted-foreground">Terapeuta Ocupacional</p>
                    </div>

                    <div className="text-center group">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden mx-auto mb-3 shadow-lg transition-transform duration-500 group-hover:scale-105">
                        <img 
                          src="/images/anabel-madeiro.jpeg" 
                          alt="Anabel Madeira" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="font-semibold text-foreground text-sm">Anabel Madeira</p>
                      <p className="text-xs text-muted-foreground">Psicóloga</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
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
