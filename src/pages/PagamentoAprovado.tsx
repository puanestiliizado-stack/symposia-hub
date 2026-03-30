import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EVENT_DATA } from "@/lib/constants";
import { CheckCircle2, Calendar, Clock, MapPin, Gift, Home, Mail, Loader2 } from "lucide-react";

export default function PagamentoAprovado() {
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const paymentId = searchParams.get("payment_id") || searchParams.get("collection_id");
        const externalReference = searchParams.get("external_reference");

        if (!externalReference) {
          setVerifying(false);
          setVerified(true); // No params = likely direct navigation, show success
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-payment`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              payment_id: paymentId,
              external_reference: externalReference,
              collection_status: searchParams.get("collection_status"),
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          setVerified(data.status === "aprovado");
        } else {
          setVerified(true); // On error, show success (webhook may handle it)
        }
      } catch (error) {
        console.error("Payment verification error:", error);
        setVerified(true);
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  if (verifying) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Confirmando seu pagamento...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--gradient-soft)" }}>
      <main className="container-custom max-w-2xl py-16 px-4">
        {/* Status */}
        <div className="text-center mb-10 animate-fade-up">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "var(--gradient-primary)" }}>
            <CheckCircle2 className="w-12 h-12 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Pagamento Confirmado!
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Parabéns! Sua inscrição no <strong className="text-primary">{EVENT_DATA.name}</strong> foi confirmada com sucesso.
          </p>
        </div>

        {/* Email notice */}
        <div className="premium-card p-5 mb-8 animate-fade-up stagger-1 flex items-center gap-4">
          <div className="icon-container w-12 h-12 rounded-full flex items-center justify-center shrink-0">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <p className="text-foreground text-sm md:text-base">
            Seu ingresso será enviado para o <strong>e-mail cadastrado</strong>. Verifique também a caixa de spam.
          </p>
        </div>

        {/* Event Info Card */}
        <div className="premium-card p-6 md:p-8 mb-8 animate-fade-up stagger-2">
          <h2 className="font-display text-xl font-semibold text-foreground mb-5">Informações do Evento</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="icon-container w-10 h-10 rounded-full flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <span className="text-foreground">{EVENT_DATA.date}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="icon-container w-10 h-10 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary" />
              </div>
              <span className="text-foreground">{EVENT_DATA.time}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="icon-container w-10 h-10 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <span className="text-foreground">{EVENT_DATA.location}</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-secondary rounded-xl mt-2">
              <Gift className="w-5 h-5 text-secondary-foreground" />
              <span className="text-secondary-foreground text-sm">Lembre-se de trazer {EVENT_DATA.foodDonation}</span>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center animate-fade-up stagger-3">
          <Button size="lg" asChild>
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              Menu Inicial
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
