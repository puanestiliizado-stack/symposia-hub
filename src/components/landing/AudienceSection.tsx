import { Card, CardContent } from "@/components/ui/card";
import { Heart, Stethoscope, GraduationCap, BookOpen, Zap } from "lucide-react";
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
        {/* CTA Banner */}
        <div className="mb-10 animate-fade-up">
          <a
            href="#ingressos"
            className="group mx-auto flex items-center justify-center gap-3 max-w-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-600 hover:via-yellow-500 hover:to-amber-600 text-amber-950 font-bold text-base sm:text-lg px-8 py-4 rounded-2xl shadow-[0_8px_30px_-6px_hsl(45deg_90%_50%/0.4)] hover:shadow-[0_12px_40px_-6px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 animate-pulse"
          >
            <Zap className="w-5 h-5 flex-shrink-0" />
            <span>Aproveite 15% OFF ainda hoje!</span>
            <Zap className="w-5 h-5 flex-shrink-0" />
          </a>
        </div>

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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {AUDIENCE_PROFILES.map((profile, index) => {
            const IconComponent = iconMap[profile.icon as keyof typeof iconMap];
            return (
              <Card 
                key={profile.id} 
                className="premium-card border-0 bg-card animate-fade-up group"
                style={{ animationDelay: `${(index + 3) * 0.1}s` }}
              >
                <CardContent className="p-4 sm:p-6 lg:p-8 text-center">
                  <div className="icon-container w-14 sm:w-16 lg:w-20 h-14 sm:h-16 lg:h-20 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 transition-transform duration-500 group-hover:scale-110">
                    <IconComponent className="w-7 sm:w-8 lg:w-10 h-7 sm:h-8 lg:h-10 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-sm sm:text-base lg:text-xl mb-2 sm:mb-3 text-foreground break-words">
                    {profile.title}
                  </h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed hidden sm:block">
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
