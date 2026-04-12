import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import aboutImage from "@/assets/about-simposio.jpg";

const pillars = [
  "Multidisciplinaridade no cuidado",
  "Informação baseada em evidências",
  "Inclusão e acessibilidade",
  "Acolhimento e empatia",
];

export function AboutSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id="sobre" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-secondary/20" />
      
      <div className="container-custom relative">
        <div className="text-center animate-fade-up">
          <span className="text-primary font-medium text-sm uppercase tracking-widest">Sobre o Evento</span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 leading-tight">
            Sobre o Simpósio
          </h2>
          <p className="text-muted-foreground text-lg mt-4 max-w-2xl mx-auto">
            Conheça mais sobre o maior evento de TEA & TDAH do Piauí.
          </p>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="mt-6 inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            {isOpen ? "Fechar" : "Saiba Mais"}
            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        <div
          className={`overflow-hidden transition-all duration-500 ease-in-out ${
            isOpen ? "max-h-[2000px] opacity-100 mt-12" : "max-h-0 opacity-0 mt-0"
          }`}
        >
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
            <div className="relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
                <img
                  src={aboutImage}
                  alt="I Simpósio Piauiense de TEA & TDAH"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-8 -right-8 w-56 h-56 bg-gradient-to-br from-secondary to-secondary/50 rounded-3xl -z-10" />
              <div className="hidden sm:block absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-2xl -z-10" />
            </div>

            <div className="space-y-8">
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

              <div className="space-y-4 pt-6">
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

          {/* YouTube Video Section */}
          <div className="mt-16 max-w-4xl mx-auto">
            <p className="text-center text-foreground font-medium text-lg mb-6">
              Conheça mais sobre o simpósio
            </p>
            
            <div className="aspect-video rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-border/50 bg-muted">
              <iframe
                src="https://www.youtube.com/embed/aEvTT1KH_c0"
                title="Vídeo sobre o Simpósio TEA & TDAH"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            </div>
            
            <p className="text-center text-muted-foreground text-base mt-6 max-w-2xl mx-auto leading-relaxed">
              Assista ao vídeo e entenda a importância deste encontro para pais, estudantes, educadores e profissionais da área.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
