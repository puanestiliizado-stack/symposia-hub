import { ShieldCheck, Lock, MailCheck, Globe } from "lucide-react";

const trustCards = [
  {
    icon: ShieldCheck,
    title: "Compra Segura",
    description: "Sua inscrição é realizada em ambiente protegido.",
  },
  {
    icon: Lock,
    title: "Dados Protegidos",
    description: "Suas informações são tratadas com total segurança.",
  },
  {
    icon: MailCheck,
    title: "Confirmação Garantida",
    description: "Após a inscrição, você recebe a confirmação do processo.",
  },
  {
    icon: Globe,
    title: "Site Oficial",
    description: "Você está acessando a página oficial do simpósio.",
  },
];

export function TrustSection() {
  return (
    <section className="py-12 sm:py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background to-secondary/10" />

      <div className="container-custom relative">
        <p className="text-center text-muted-foreground text-sm uppercase tracking-widest mb-8">
          Pagamento processado em ambiente confiável
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
          {trustCards.map((card, i) => (
            <div
              key={i}
              className="flex flex-col items-center text-center p-5 sm:p-6 rounded-2xl bg-card/60 border border-border/40 backdrop-blur-sm hover:border-primary/20 transition-colors duration-300"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <card.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground text-sm sm:text-base mb-1.5">
                {card.title}
              </h3>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
