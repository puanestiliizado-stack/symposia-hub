import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EVENT_DATA } from "@/lib/constants";
import { XCircle, Home, QrCode, ShieldAlert } from "lucide-react";

export default function PagamentoRecusado() {
  const [searchParams] = useSearchParams();
  const accessToken = searchParams.get("token");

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

        {/* Explanation Card */}
        <div className="premium-card p-6 md:p-8 mb-6 animate-fade-up stagger-1">
          <div className="flex items-start gap-3 mb-4">
            <ShieldAlert className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-semibold text-foreground mb-2">
                Seu banco não autorizou a compra
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Isso geralmente acontece porque o banco emissor do seu cartão bloqueou a transação por questões de segurança. 
                Não é um problema com o evento ou com seus dados — é uma política do próprio banco.
              </p>
            </div>
          </div>
          <ul className="space-y-2 text-muted-foreground text-sm ml-9">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Filtro antifraude do banco bloqueou a transação
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Limite do cartão insuficiente ou excedido
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Cartão sem permissão para compras online
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold mt-0.5">•</span>
              Dados do cartão preenchidos incorretamente
            </li>
          </ul>
        </div>

        {/* PIX suggestion */}
        <div className="premium-card p-6 md:p-8 mb-8 animate-fade-up stagger-2 border-2 border-primary/20 bg-primary/5">
          <div className="flex items-start gap-3 mb-4">
            <QrCode className="w-6 h-6 text-primary shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-semibold text-foreground mb-2">
                💡 Pague com Pix — aprovação instantânea!
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                O Pix não depende de aprovação do banco e o pagamento é confirmado na hora. 
                É a forma mais rápida e segura de garantir sua inscrição.
              </p>
            </div>
          </div>

          <Button size="lg" className="w-full mt-2" asChild>
            <Link to={accessToken ? `/checkout/${accessToken}` : "/"}>
              <QrCode className="w-4 h-4 mr-2" />
              Tentar novamente com Pix
            </Link>
          </Button>
        </div>

        {/* Back to Home */}
        <div className="text-center animate-fade-up stagger-3">
          <Button variant="ghost" size="lg" asChild>
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              Voltar para o início
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
