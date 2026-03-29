import { Check } from "lucide-react";

const benefits = [
  "Conteúdo relevante sobre TEA e TDAH",
  "Reflexões práticas e atualizadas",
  "Contato com diferentes perspectivas e especialistas",
  "Ambiente de aprendizado e troca",
  "Uma experiência que pode agregar valor pessoal e profissional",
];

export function BenefitsSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />

      <div className="container-custom relative max-w-3xl mx-auto">
        <div className="text-center mb-10 animate-fade-up">
          <span className="text-primary font-medium text-sm uppercase tracking-widest">
            Benefícios
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mt-3">
            O que você encontra ao participar
          </h2>
        </div>

        <div className="space-y-3">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="flex items-center gap-4 p-4 sm:p-5 rounded-xl bg-card border border-border/30 animate-fade-up group hover:border-primary/30 transition-colors"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                <Check className="w-4 h-4 text-primary" />
              </div>
              <span className="text-foreground font-medium text-sm sm:text-base">{benefit}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
