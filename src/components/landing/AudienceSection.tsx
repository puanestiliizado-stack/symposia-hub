import { Heart, GraduationCap, BookOpen, Stethoscope } from "lucide-react";

const profiles = [
  {
    icon: Heart,
    title: "Pais e familiares",
    description: "Direção, clareza e apoio real para entender melhor como ajudar quem você ama.",
  },
  {
    icon: GraduationCap,
    title: "Estudantes",
    description: "Amplie sua visão e prepare-se para atuar com mais consciência e competência.",
  },
  {
    icon: BookOpen,
    title: "Educadores",
    description: "Estratégias práticas para acolher e orientar melhor seus alunos em sala de aula.",
  },
  {
    icon: Stethoscope,
    title: "Profissionais da área",
    description: "Atualize sua prática e fortaleça sua atuação com as abordagens mais recentes.",
  },
];

export function AudienceSection() {
  return (
    <section className="py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-muted/30 to-background" />

      <div className="container-custom relative">
        <div className="text-center mb-8 sm:mb-10 max-w-2xl mx-auto">
          <span className="text-primary font-medium text-xs uppercase tracking-widest">
            Para quem é
          </span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mt-2 mb-3">
            Este simpósio foi pensado para quem vive essa realidade
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-3xl mx-auto">
          {profiles.map((profile, index) => (
            <div
              key={index}
              className="flex items-start gap-4 p-4 sm:p-5 rounded-xl bg-card border border-border/30"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <profile.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm sm:text-base mb-1 text-foreground">
                  {profile.title}
                </h3>
                <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                  {profile.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
