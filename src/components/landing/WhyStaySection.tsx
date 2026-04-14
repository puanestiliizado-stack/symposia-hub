import { Lightbulb, Heart, HelpCircle } from "lucide-react";

const blocks = [
  {
    icon: Lightbulb,
    text: "Porque lidar com TEA e TDAH exige mais do que boa vontade. Exige entendimento, sensibilidade e orientação prática.",
  },
  {
    icon: HelpCircle,
    text: "Porque muitas dúvidas do dia a dia só começam a fazer sentido quando ouvimos especialistas e diferentes perspectivas no mesmo espaço.",
  },
  {
    icon: Heart,
    text: "Porque participar pode trazer mais clareza para decisões, atitudes e caminhos que impactam famílias, escolas e profissionais.",
  },
];

export function WhyStaySection() {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />

      <div className="container-custom relative max-w-3xl mx-auto">
        <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground text-center mb-6 sm:mb-8">
          Por que vale a pena continuar aqui?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {blocks.map((block, i) => (
            <div
              key={i}
              className="flex flex-col items-center text-center p-4 sm:p-5 rounded-xl bg-card border border-border/30"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <block.icon className="w-4 h-4 text-primary" />
              </div>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                {block.text}
              </p>
            </div>
          ))}
        </div>

        <p className="text-center text-muted-foreground text-sm sm:text-base">
          Continue e veja o que este encontro pode agregar à sua visão e à sua prática.
        </p>
      </div>
    </section>
  );
}
