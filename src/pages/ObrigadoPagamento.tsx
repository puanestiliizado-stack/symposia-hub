import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EVENT_DATA } from "@/lib/constants";
import { 
  CheckCircle2, Calendar, Clock, MapPin, Gift, 
  MessageCircle, Instagram, Home, Loader2, XCircle, AlertTriangle 
} from "lucide-react";

type PaymentStatus = "approved" | "pending" | "rejected" | "unknown";

export default function ObrigadoPagamento() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<PaymentStatus>("unknown");

  // InfinityPay redirect params — adjust keys when integration docs are confirmed
  const paymentId = searchParams.get("payment_id") || searchParams.get("transactionId") || searchParams.get("id");
  const rawStatus = searchParams.get("status") || searchParams.get("payment_status");
  const externalRef = searchParams.get("external_reference") || searchParams.get("reference");

  useEffect(() => {
    if (rawStatus) {
      const mapped = rawStatus.toLowerCase();
      if (["approved", "success", "paid", "captured"].includes(mapped)) {
        setStatus("approved");
      } else if (["pending", "in_process", "processing"].includes(mapped)) {
        setStatus("pending");
      } else if (["rejected", "refused", "failed", "cancelled"].includes(mapped)) {
        setStatus("rejected");
      }
    } else {
      // No status param — assume approved (user landed here via success redirect)
      setStatus("approved");
    }
  }, [rawStatus]);

  const statusConfig = {
    approved: {
      icon: <CheckCircle2 className="w-10 h-10 text-emerald-100" />,
      bgIcon: "bg-emerald-500",
      title: "Pagamento Confirmado!",
      subtitle: "Parabéns! Sua inscrição foi confirmada com sucesso.",
      accent: "text-emerald-600",
    },
    pending: {
      icon: <Loader2 className="w-10 h-10 text-amber-100 animate-spin" />,
      bgIcon: "bg-amber-500",
      title: "Pagamento em Processamento",
      subtitle: "Seu pagamento está sendo processado. Você receberá a confirmação em breve.",
      accent: "text-amber-600",
    },
    rejected: {
      icon: <XCircle className="w-10 h-10 text-red-100" />,
      bgIcon: "bg-red-500",
      title: "Pagamento Não Aprovado",
      subtitle: "Infelizmente seu pagamento não foi aprovado. Tente novamente ou entre em contato.",
      accent: "text-red-600",
    },
    unknown: {
      icon: <AlertTriangle className="w-10 h-10 text-muted-foreground" />,
      bgIcon: "bg-muted",
      title: "Status do Pagamento",
      subtitle: "Estamos verificando o status do seu pagamento.",
      accent: "text-muted-foreground",
    },
  };

  const config = statusConfig[status];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-secondary/20 py-16 px-4">
      <div className="container-custom max-w-2xl">
        {/* Status Header */}
        <div className="text-center mb-8 animate-fade-up">
          <div className={`w-20 h-20 ${config.bgIcon} rounded-full flex items-center justify-center mx-auto mb-6`}>
            {config.icon}
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            {config.title}
          </h1>
          <p className="text-muted-foreground text-lg">
            {config.subtitle}
          </p>
        </div>

        {/* Payment Details */}
        {(paymentId || externalRef) && (
          <Card className="mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-4">Detalhes do Pagamento</h2>
              <div className="space-y-2 text-sm">
                {paymentId && (
                  <p><strong>ID da Transação:</strong> <span className="font-mono text-xs">{paymentId}</span></p>
                )}
                {externalRef && (
                  <p><strong>Referência:</strong> <span className="font-mono text-xs">{externalRef}</span></p>
                )}
                <p>
                  <strong>Status:</strong>{" "}
                  <span className={`font-semibold ${config.accent}`}>
                    {status === "approved" && "Aprovado ✓"}
                    {status === "pending" && "Processando..."}
                    {status === "rejected" && "Não aprovado"}
                    {status === "unknown" && "Verificando..."}
                  </span>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Event Info — shown for approved/pending */}
        {(status === "approved" || status === "pending") && (
          <Card className="mb-8 animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-4">Informações do Evento</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span>{EVENT_DATA.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary" />
                  <span>{EVENT_DATA.time}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span>{EVENT_DATA.location}</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                  <Gift className="w-5 h-5 text-primary" />
                  <span>Lembre-se de trazer {EVENT_DATA.foodDonation}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rejected — retry CTA */}
        {status === "rejected" && (
          <Card className="mb-8 animate-fade-up border-destructive/30" style={{ animationDelay: "0.2s" }}>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-4">
                Se o problema persistir, entre em contato pelo WhatsApp para obter ajuda.
              </p>
              <Button asChild>
                <Link to="/">Tentar Novamente</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Social CTAs */}
        {status !== "rejected" && (
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Button className="flex-1" variant="outline" asChild>
              <a href="#" target="_blank">
                <MessageCircle className="w-4 h-4 mr-2" />
                Grupo do WhatsApp
              </a>
            </Button>
            <Button className="flex-1" variant="outline" asChild>
              <a href="#" target="_blank">
                <Instagram className="w-4 h-4 mr-2" />
                Siga no Instagram
              </a>
            </Button>
          </div>
        )}

        <div className="text-center mt-8 animate-fade-up" style={{ animationDelay: "0.4s" }}>
          <Button asChild>
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              Voltar ao início
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
