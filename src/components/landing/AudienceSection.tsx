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
    <section className="section-padding bg-muted/30">
      <div className="container-custom">
        <div className="text-center mb-12 animate-fade-up">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Para Quem é Este Evento?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Se você se identifica com algum desses perfis, este evento foi pensado para você.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {AUDIENCE_PROFILES.map((profile, index) => {
            const IconComponent = iconMap[profile.icon as keyof typeof iconMap];
            return (
              <Card 
                key={profile.id} 
                className="hover-lift border-border/50 bg-card animate-fade-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2 text-foreground">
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