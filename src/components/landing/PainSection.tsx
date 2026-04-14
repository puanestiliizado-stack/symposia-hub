import { AlertCircle } from "lucide-react";

export function PainSection() {
  return (
    <section className="py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden bg-primary text-primary-foreground">
      <div className="container-custom relative max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 mb-5">
          <AlertCircle className="w-4 h-4 text-amber-300" />
          <span className="text-primary-foreground/70 text-xs uppercase tracking-widest font-medium">
            Por que este evento importa
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-5 leading-tight">
          Você sente que precisa{" "}
          <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
            entender melhor, agir melhor e se preparar mais?
          </span>
        </h2>

        <div className="space-y-3 text-primary-foreground/80 text-sm sm:text-base leading-relaxed">
          <p>
            A insegurança diante do diagnóstico, a dúvida sobre inclusão, a dificuldade em encontrar orientação prática — tudo isso pesa no dia a dia de quem convive com o TEA e o TDAH.
          </p>
          <p>
            Este simpósio existe para oferecer direção, clareza e conexão com quem vive e estuda essa realidade.
          </p>
        </div>
      </div>
    </section>
  );
}
