import { Clock } from "lucide-react";

/**
 * Aviso compacto para inserir DENTRO de formulários (modais).
 * Curto, persuasivo, sem poluir o formulário.
 */
export function AindaDaTempoNotice() {
  return (
    <div className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/8 to-amber-500/5 p-3.5 flex gap-3 items-start">
      <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
        <Clock className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 text-left">
        <p className="text-sm font-bold text-foreground leading-tight mb-1">
          Ainda dá tempo de participar.
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          O evento acontece <strong className="text-foreground">amanhã</strong> e a programação segue até <strong className="text-foreground">17:30</strong>. Também haverá venda de ingressos no local, conforme disponibilidade.
        </p>
      </div>
    </div>
  );
}
