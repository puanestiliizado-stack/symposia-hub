import { Card, CardContent } from "@/components/ui/card";
import { SPEAKERS } from "@/lib/constants";

export function SpeakersSection() {
  return (
    <section id="palestrantes" className="section-padding relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/40 via-muted/20 to-background" />
      
      <div className="container-custom relative">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span 
            className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up"
          >
            Especialistas
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Palestrantes
          </h2>
          <p 
            className="text-muted-foreground text-lg leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Profissionais renomados que compartilharão seus conhecimentos 
            e experiências durante o evento.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SPEAKERS.map((speaker, index) => (
            <Card 
              key={speaker.id} 
              className="premium-card overflow-hidden border-0 animate-fade-up group"
              style={{ animationDelay: `${(index + 3) * 0.1}s` }}
            >
              <CardContent className="p-0">
                <div className="aspect-square overflow-hidden relative">
                  <img
                    src={speaker.image}
                    alt={speaker.name}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                  />
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                <div className="p-8 text-center relative">
                  {/* Decorative line */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-primary/50 to-accent/50 rounded-full" />
                  <h3 className="font-display font-semibold text-xl text-foreground mt-2">
                    {speaker.name}
                  </h3>
                  <p className="text-primary text-sm mt-2 font-medium">{speaker.role}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
