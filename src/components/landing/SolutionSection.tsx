import { Lightbulb } from "lucide-react";

export function SolutionSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />

      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-6 animate-fade-up">
          <Lightbulb className="w-5 h-5 text-primary" />
          <span className="text-primary font-medium text-sm uppercase tracking-widest">
            Solução
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          Este simpósio foi criado para{" "}
          <span className="text-primary">encurtar esse caminho</span>
        </h2>

        <p className="text-muted-foreground text-base sm:text-lg leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
          Aqui, você terá acesso a palestras, debates e trocas com especialistas sobre diagnóstico, direitos, estratégias, cuidado, inclusão e qualidade de vida para pessoas com TEA e TDAH.
        </p>
      </div>
    </section>
  );
}
