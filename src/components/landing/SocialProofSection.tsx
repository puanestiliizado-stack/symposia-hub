import { Users, Heart, Target } from "lucide-react";

interface SocialProofSectionProps {
  onInscricaoClick: () => void;
}

export function SocialProofSection({ onInscricaoClick }: SocialProofSectionProps) {
  const proofs = [
    {
      icon: Users,
      value: "150+",
      label: "participantes já demonstraram interesse nesta edição",
    },
    {
      icon: Heart,
      value: "Multidisciplinar",
      label: "Evento com presença de pais, profissionais e educadores",
    },
    {
      icon: Target,
      value: "Prático",
      label: "Conteúdo relevante, prático e pensado para aplicação real",
    },
  ];

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/30 to-background" />

      <div className="container-custom relative">
        <p className="text-center text-muted-foreground text-base sm:text-lg max-w-3xl mx-auto mb-10 animate-fade-up">
          Mais pessoas estão decidindo participar desta edição porque sabem que esse é um{" "}
          <strong className="text-foreground">tema urgente, atual e transformador.</strong>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
          {proofs.map((proof, index) => (
            <div
              key={index}
              className="premium-card border-0 p-6 text-center animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="icon-container w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4">
                <proof.icon className="w-7 h-7 text-primary" />
              </div>
              <p className="font-display text-xl font-bold text-foreground mb-2">{proof.value}</p>
              <p className="text-muted-foreground text-sm leading-relaxed">{proof.label}</p>
            </div>
          ))}
        </div>

        {/* Conversion strip */}
        <div className="mt-10 text-center animate-fade-up" style={{ animationDelay: "0.3s" }}>
          <button
            onClick={onInscricaoClick}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-4 rounded-2xl transition-all duration-300 text-sm sm:text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
          >
            Quero garantir minha vaga agora
          </button>
          <p className="text-muted-foreground/60 text-xs mt-3">
            Inscrição rápida • Vagas limitadas • Decisão ideal: hoje
          </p>
        </div>
      </div>
    </section>
  );
}
