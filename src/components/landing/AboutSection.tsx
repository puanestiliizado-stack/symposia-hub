import { CheckCircle2 } from "lucide-react";

const pillars = [
  "Multidisciplinaridade no cuidado",
  "Informação baseada em evidências",
  "Inclusão e acessibilidade",
  "Acolhimento e empatia",
];

export function AboutSection() {
  return (
    <section id="sobre" className="section-padding">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative animate-fade-up">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&q=80"
                alt="Família acolhedora"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-secondary rounded-2xl -z-10" />
          </div>

          {/* Content */}
          <div className="space-y-6 animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Sobre o Simpósio
            </h2>
            
            <p className="text-muted-foreground text-lg leading-relaxed">
              O Simpósio TEA & TDAH nasceu da necessidade de criar um espaço de 
              conhecimento e troca de experiências entre famílias, profissionais 
              e educadores que lidam diariamente com os desafios e conquistas 
              relacionados ao Transtorno do Espectro Autista e ao TDAH.
            </p>

            <p className="text-muted-foreground leading-relaxed">
              Nosso objetivo é proporcionar um ambiente acolhedor onde informações 
              de qualidade, baseadas em evidências científicas, possam ser 
              compartilhadas de forma acessível e humanizada.
            </p>

            <div className="space-y-3 pt-4">
              {pillars.map((pillar, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">{pillar}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}