import { CheckCircle2, ArrowRight } from "lucide-react";

interface WhyTodaySectionProps {
  onInscricaoClick: () => void;
}

const bullets = [
  "Parar de adiar uma decisão que pode mudar sua forma de lidar com o TEA e TDAH",
  "Sair do ciclo de dúvidas e buscar clareza com quem estuda e vive o tema",
  "Ter acesso a estratégias práticas que você pode aplicar no dia seguinte",
  "Se conectar com profissionais, famílias e educadores que compartilham os mesmos desafios",
  "Dar o primeiro passo concreto para transformar informação em ação",
];

export function WhyTodaySection({ onInscricaoClick }: WhyTodaySectionProps) {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-muted/30 via-muted/50 to-muted/30" />

      <div className="container-custom relative max-w-3xl mx-auto">
        <div className="text-center mb-10 animate-fade-up">
          <span className="text-primary font-medium text-sm uppercase tracking-widest">
            Por que agora
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6">
            O que muda quando você decide participar?
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
            Esperar pode parecer seguro, mas a falta de preparo e informação continua pesando no dia a dia. Decidir agora é escolher avançar.
          </p>
        </div>

        <div className="space-y-4 mb-10">
          {bullets.map((bullet, index) => (
            <div
              key={index}
              className="flex items-start gap-4 p-4 rounded-xl bg-card/80 border border-border/30 animate-fade-up"
              style={{ animationDelay: `${(index + 1) * 0.08}s` }}
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
              </div>
              <span className="text-foreground font-medium text-sm sm:text-base">{bullet}</span>
            </div>
          ))}
        </div>

        <div className="text-center animate-fade-up" style={{ animationDelay: "0.5s" }}>
          <button
            onClick={onInscricaoClick}
            className="h-14 px-8 sm:px-10 text-sm sm:text-base font-bold rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 hover:shadow-[0_8px_30px_-4px_hsl(45deg_90%_50%/0.5)] hover:-translate-y-1 transition-all duration-500 group inline-flex items-center cursor-pointer"
          >
            Quero garantir minha vaga
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
}
