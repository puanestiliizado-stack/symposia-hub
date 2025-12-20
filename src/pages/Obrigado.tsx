import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EVENT_DATA, TICKET_TYPES } from "@/lib/constants";
import { CheckCircle2, Calendar, Clock, MapPin, Gift, MessageCircle, Instagram, Home } from "lucide-react";

export default function Obrigado() {
  // Now using access_token instead of inscritoId for security
  const { inscritoId: accessToken } = useParams();
  const [inscrito, setInscrito] = useState<any>(null);

  useEffect(() => {
    const fetchInscrito = async () => {
      if (!accessToken) return;
      
      // Use edge function with custom header (more secure than URL params)
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-inscrito`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-access-token": accessToken,
          },
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (!data?.error) {
          setInscrito(data);
        }
      }
    };
    fetchInscrito();
  }, [accessToken]);

  const ticket = inscrito ? TICKET_TYPES[inscrito.tipo_ingresso as keyof typeof TICKET_TYPES] : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-secondary/20 py-16 px-4">
      <div className="container-custom max-w-2xl">
        <div className="text-center mb-8 animate-fade-up">
          <div className="w-20 h-20 bg-success rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-success-foreground" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Inscrição Confirmada!
          </h1>
          <p className="text-muted-foreground text-lg">
            Parabéns! Você deu um passo importante no cuidado e na informação.
          </p>
        </div>

        {inscrito && (
          <Card className="mb-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-4">Dados da sua inscrição</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Nome:</strong> {inscrito.nome}</p>
                <p><strong>E-mail:</strong> {inscrito.email}</p>
                <p><strong>Ingresso:</strong> {ticket?.name}</p>
                <p><strong>Valor:</strong> R$ {inscrito.valor?.toFixed(2)}</p>
              </div>
            </CardContent>
          </Card>
        )}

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
