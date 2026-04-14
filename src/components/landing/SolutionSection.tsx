import { Lightbulb, Mic, MessageSquare, BookOpen, Users, RefreshCw } from "lucide-react";

const items = [
  { icon: Mic, label: "Palestras com especialistas" },
  { icon: MessageSquare, label: "Debates e mesas redondas" },
  { icon: Users, label: "Troca de experiências" },
  { icon: BookOpen, label: "Conteúdo aplicável no dia a dia" },
  { icon: RefreshCw, label: "Atualização profissional" },
];

export function SolutionSection() {
  return (
    <section className="py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />

      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-5">
          <Lightbulb className="w-4 h-4 text-primary" />
          <span className="text-primary font-medium text-xs uppercase tracking-widest">
            O que você vai encontrar
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">
          Um dia inteiro de aprendizado prático e conexão real
        </h2>

        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-8">
          Conteúdo pensado para quem quer sair com mais clareza, estratégias e confiança — seja pai, educador, estudante ou profissional.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-card border border-border/30 text-left">
              <item.icon className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="text-foreground text-xs sm:text-sm font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
