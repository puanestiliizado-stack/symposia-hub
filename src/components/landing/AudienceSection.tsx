import { Card, CardContent } from "@/components/ui/card";
import { Heart, Stethoscope, GraduationCap, BookOpen } from "lucide-react";
import { AUDIENCE_PROFILES } from "@/lib/constants";

const iconMap = {
  Heart,
  Stethoscope,
  GraduationCap,
  BookOpen,
};

export function AudienceSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-muted/30 to-background" />
      
      <div className="container-custom relative">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span 
            className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up"
          >
            Público-Alvo
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Para Quem é Este Evento?
          </h2>
          <p 
            className="text-muted-foreground text-lg leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Se você se identifica com algum desses perfis, este evento foi pensado para você.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {AUDIENCE_PROFILES.map((profile, index) => {
            const IconComponent = iconMap[profile.icon as keyof typeof iconMap];
            return (
              <Card 
                key={profile.id} 
                className="premium-card border-0 bg-card animate-fade-up group"
                style={{ animationDelay: `${(index + 3) * 0.1}s` }}
              >
                <CardContent className="p-8 text-center">
                  <div className="icon-container w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-transform duration-500 group-hover:scale-110">
                    <IconComponent className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-xl mb-3 text-foreground">
                    {profile.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {profile.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
