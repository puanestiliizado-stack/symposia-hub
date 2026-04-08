import { Card, CardContent } from "@/components/ui/card";
import { Heart, GraduationCap, BookOpen, Stethoscope } from "lucide-react";

const profiles = [
  {
    icon: Heart,
    title: "Pais e mães",
    description: "Se você sente que precisa entender melhor como ajudar seu filho, este simpósio foi pensado para te oferecer direção, clareza e apoio real.",
  },
  {
    icon: GraduationCap,
    title: "Estudantes",
    description: "Se você quer sair na frente, ampliar sua visão e se preparar melhor para atuar com mais consciência e competência, essa é uma oportunidade real de crescimento.",
  },
  {
    icon: BookOpen,
    title: "Educadores",
    description: "Se você trabalha na educação e sente a responsabilidade de acolher e orientar melhor seus alunos, este simpósio vai te entregar visão, sensibilidade e estratégias mais eficazes.",
  },
  {
    icon: Stethoscope,
    title: "Profissionais da área",
    description: "Se você já atua na área e quer ampliar repertório, atualizar sua prática e fortalecer sua atuação profissional, este simpósio é o ambiente certo.",
  },
];

export function AudienceSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-muted/30 to-background" />

      <div className="container-custom relative">
        <div className="text-center mb-12 sm:mb-16 max-w-3xl mx-auto">
          <span className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up">
            Para quem é
          </span>
          <h2
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Este simpósio foi pensado para quem vive essa realidade
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {profiles.map((profile, index) => (
            <Card
              key={index}
              className="premium-card border-0 bg-card animate-fade-up group"
              style={{ animationDelay: `${(index + 2) * 0.1}s` }}
            >
              <CardContent className="p-6 sm:p-8">
                <div className="flex items-start gap-5">
                  <div className="icon-container w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-500 group-hover:scale-110">
                    <profile.icon className="w-7 sm:w-8 h-7 sm:h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base sm:text-xl mb-2 text-foreground">
                      {profile.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {profile.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
