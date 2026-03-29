import { Sparkles } from "lucide-react";

export function DesireSection() {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
        backgroundSize: '48px 48px'
      }} />
      <div className="absolute top-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />

      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-6 animate-fade-up">
          <Sparkles className="w-5 h-5 text-amber-300" />
          <span className="text-primary-foreground/70 text-sm uppercase tracking-widest font-medium">
            Oportunidade
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-6 animate-fade-up leading-tight" style={{ animationDelay: "0.1s" }}>
          Mais do que um evento: uma oportunidade de{" "}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
            crescimento real
          </span>
        </h2>

        <div className="space-y-4 text-primary-foreground/80 text-base sm:text-lg leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <p>
            O II Simpósio Piauiense de TEA & TDAH foi pensado para reunir informação relevante, troca de experiências e conteúdo que faz diferença na prática.
          </p>
          <p>
            Se você é pai, mãe, profissional da saúde, educador ou alguém envolvido diretamente com essa realidade, esta é uma oportunidade de aprendizado, atualização e conexão que merece sua atenção <strong className="text-primary-foreground">agora</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}
