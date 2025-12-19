import { Card, CardContent } from "@/components/ui/card";
import { SPEAKERS } from "@/lib/constants";

export function SpeakersSection() {
  return (
    <section id="palestrantes" className="section-padding bg-muted/30">
      <div className="container-custom">
        <div className="text-center mb-12 animate-fade-up">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Palestrantes
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Profissionais renomados que compartilharão seus conhecimentos 
            e experiências durante o evento.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SPEAKERS.map((speaker, index) => (
            <Card 
              key={speaker.id} 
              className="overflow-hidden hover-lift border-border/50 animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-0">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={speaker.image}
                    alt={speaker.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
                <div className="p-6 text-center">
                  <h3 className="font-display font-semibold text-lg text-foreground">
                    {speaker.name}
                  </h3>
                  <p className="text-primary text-sm mt-1">{speaker.role}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}