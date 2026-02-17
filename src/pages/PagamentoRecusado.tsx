import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EVENT_DATA } from "@/lib/constants";
import { XCircle, Home } from "lucide-react";

export default function PagamentoRecusado() {
  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-soft)" }}>
      <main className="container-custom max-w-2xl py-16 px-4">
        {/* Status */}
        <div className="text-center mb-10 animate-fade-up">
          <div className="w-24 h-24 bg-destructive rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-12 h-12 text-destructive-foreground" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Pagamento Não Aprovado
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Infelizmente seu pagamento para o <strong className="text-primary">{EVENT_DATA.name}</strong> não foi aprovado.
          </p>
        </div>

        {/* Info Card */}
        <div className="premium-card p-6 md:p-8 mb-8 animate-fade-up stagger-1">
          <h2 className="font-display text-xl font-semibold text-foreground mb-4">O que pode ter acontecido?</h2>
          <ul className="space-y-3 text-muted-foreground text-sm">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Saldo insuficiente no cartão ou conta bancária
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Dados do pagamento preenchidos incorretamente
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Limite do cartão excedido
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Transação bloqueada pelo banco emissor
            </li>
          </ul>
        </div>

        {/* Back to Home */}
        <div className="text-center animate-fade-up stagger-2">
          <Button size="lg" asChild>
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              Tentar Novamente
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
