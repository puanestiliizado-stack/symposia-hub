import { AlertCircle } from "lucide-react";

export function PainSection() {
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
          <AlertCircle className="w-5 h-5 text-amber-300" />
          <span className="text-primary-foreground/70 text-sm uppercase tracking-widest font-medium">
            Identificação
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-6 animate-fade-up leading-tight" style={{ animationDelay: "0.1s" }}>
          Você sente que precisa{" "}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
            entender melhor, agir melhor e se preparar mais?
          </span>
        </h2>

        <div className="space-y-4 text-primary-foreground/80 text-base sm:text-lg leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <p>
            Muitas famílias convivem com dúvidas diárias. Muitos estudantes querem se preparar, mas sentem falta de vivência prática. Educadores enfrentam desafios reais em sala de aula. E profissionais precisam se atualizar para oferecer uma atuação mais segura, humana e eficaz.
          </p>
          <p className="text-primary-foreground/60 text-sm sm:text-base">
            Continuar sem direção pode custar tempo, oportunidades e, principalmente, o bem-estar de quem precisa de apoio agora.
          </p>
        </div>
      </div>
    </section>
  );
}
