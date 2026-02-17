import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EVENT_DATA } from "@/lib/constants";
import { XCircle, MessageCircle, Home, RefreshCw } from "lucide-react";

export default function PagamentoRecusado() {
  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-soft)" }}>
      {/* Header com logo */}
      <header className="w-full bg-primary py-4 px-4">
        <div className="container-custom flex items-center justify-center">
          <img src="/images/ladob-logo.png" alt="Lado B Criativo" className="h-12 md:h-16" />
        </div>
      </header>

      <main className="container-custom max-w-2xl py-12 px-4">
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

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-up stagger-2">
          <Button className="flex-1" size="lg" asChild>
            <Link to="/">
              <RefreshCw className="w-4 h-4 mr-2" />
              Tentar Novamente
            </Link>
          </Button>
          <Button className="flex-1 btn-glow" variant="outline" size="lg" asChild>
            <a href="#" target="_blank">
              <MessageCircle className="w-4 h-4 mr-2" />
              Falar no WhatsApp
            </a>
          </Button>
        </div>

        {/* Back to Home */}
        <div className="text-center animate-fade-up stagger-3">
          <Button variant="ghost" size="lg" asChild>
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              Voltar ao início
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
