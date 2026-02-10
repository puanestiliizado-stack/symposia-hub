import { CheckCircle2 } from "lucide-react";
import aboutImage from "@/assets/about-simposio.jpg";

const pillars = [
  "Multidisciplinaridade no cuidado",
  "Informação baseada em evidências",
  "Inclusão e acessibilidade",
  "Acolhimento e empatia",
];

export function AboutSection() {
  return (
    <section id="sobre" className="section-padding relative overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-secondary/20" />
      
      <div className="container-custom relative">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
          {/* Image */}
          <div className="relative animate-fade-up">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
              <img
                src={aboutImage}
                alt="I Simpósio Piauiense de TEA & TDAH"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            {/* Decorative elements - hidden on mobile to prevent overflow */}
            <div className="hidden sm:block absolute -bottom-8 -right-8 w-56 h-56 bg-gradient-to-br from-secondary to-secondary/50 rounded-3xl -z-10" />
            <div className="hidden sm:block absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-2xl -z-10" />
          </div>

          {/* Content */}
          <div className="space-y-8">
            <div className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
              <span className="text-primary font-medium text-sm uppercase tracking-widest">Sobre o Evento</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 leading-tight">
                Sobre o Simpósio
              </h2>
            </div>
            
            <p 
              className="text-muted-foreground text-lg leading-relaxed animate-fade-up"
              style={{ animationDelay: "0.2s" }}
            >
              O Simpósio TEA & TDAH nasceu da necessidade de criar um espaço de 
              conhecimento e troca de experiências entre famílias, profissionais 
              e educadores que lidam diariamente com os desafios e conquistas 
              relacionados ao Transtorno do Espectro Autista e ao TDAH.
            </p>

            <p 
              className="text-muted-foreground leading-relaxed animate-fade-up"
              style={{ animationDelay: "0.3s" }}
            >
              Nosso objetivo é proporcionar um ambiente acolhedor onde informações 
              de qualidade, baseadas em evidências científicas, possam ser 
              compartilhadas de forma acessível e humanizada.
            </p>

            <div 
              className="space-y-4 pt-6 animate-fade-up"
              style={{ animationDelay: "0.4s" }}
            >
              {pillars.map((pillar, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-transparent hover:from-primary/10 transition-all duration-500 group"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-foreground font-medium">{pillar}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
