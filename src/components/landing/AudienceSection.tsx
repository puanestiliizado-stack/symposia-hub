import { Card, CardContent } from "@/components/ui/card";
import { Heart, Stethoscope, GraduationCap } from "lucide-react";

const profiles = [
  {
    icon: Heart,
    title: "Para pais e familiares",
    description: "Entenda melhor, amplie sua visão e participe de um ambiente de aprendizado e orientação.",
  },
  {
    icon: Stethoscope,
    title: "Para profissionais",
    description: "Atualize sua atuação, fortaleça seu repertório e participe de discussões relevantes sobre TEA e TDAH.",
  },
  {
    icon: GraduationCap,
    title: "Para educadores",
    description: "Tenha acesso a reflexões e estratégias que podem ampliar sua compreensão e impacto.",
  },
];

export function AudienceSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-muted/30 to-background" />

      <div className="container-custom relative">
        <div className="text-center mb-12 sm:mb-16 max-w-3xl mx-auto">
          <span className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up">
            Público-Alvo
          </span>
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Este simpósio é para quem quer sair do superficial e avançar com mais clareza
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {profiles.map((profile, index) => (
            <Card
              key={index}
              className="premium-card border-0 bg-card animate-fade-up group"
              style={{ animationDelay: `${(index + 2) * 0.1}s` }}
            >
              <CardContent className="p-6 sm:p-8 text-center">
                <div className="icon-container w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 sm:mb-6 transition-transform duration-500 group-hover:scale-110">
                  <profile.icon className="w-8 sm:w-10 h-8 sm:h-10 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-base sm:text-xl mb-3 text-foreground">
                  {profile.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {profile.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
