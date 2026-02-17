import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EVENT_DATA } from "@/lib/constants";
import { CheckCircle2, Calendar, Clock, MapPin, Gift, MessageCircle, Instagram, Home } from "lucide-react";

export default function PagamentoAprovado() {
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

        {/* Event Info Card */}
        <div className="premium-card p-6 md:p-8 mb-8 animate-fade-up stagger-1">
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

        {/* Social CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-up stagger-2">
          <Button className="flex-1 btn-glow" variant="outline" size="lg" asChild>
            <a href="#" target="_blank">
              <MessageCircle className="w-4 h-4 mr-2" />
              Grupo do WhatsApp
            </a>
          </Button>
          <Button className="flex-1 btn-glow" variant="outline" size="lg" asChild>
            <a href="#" target="_blank">
              <Instagram className="w-4 h-4 mr-2" />
              Siga no Instagram
            </a>
          </Button>
        </div>

        {/* Back to Home */}
        <div className="text-center animate-fade-up stagger-3">
          <Button size="lg" asChild>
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
