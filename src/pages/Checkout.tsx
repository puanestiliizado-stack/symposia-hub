import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TICKET_TYPES, EVENT_DATA } from "@/lib/constants";
import { Loader2, ArrowLeft } from "lucide-react";
import { useLotInfo } from "@/hooks/useLotInfo";
import { toast } from "sonner";

export default function Checkout() {
  const { inscritoId: accessToken } = useParams();
  const navigate = useNavigate();
  const [inscrito, setInscrito] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const { lotInfo } = useLotInfo();

  useEffect(() => {
    const fetchInscrito = async () => {
      if (!accessToken) return;
      
      try {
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
        
        if (!response.ok) {
          navigate("/");
          return;
        }
        
        const inscritoData = await response.json();
        
        if (inscritoData?.error) {
          navigate("/");
          return;
        }
        
        setInscrito(inscritoData);
      } catch (error) {
        console.error("Error fetching inscrito:", error);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    
    fetchInscrito();
  }, [accessToken, navigate]);

  const handleProcessPayment = async () => {
    if (!inscrito || !accessToken) return;
    setProcessing(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-payment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-access-token": accessToken,
          },
          body: JSON.stringify({
            success_url: `${window.location.origin}/pagamento/aprovado`,
            failure_url: `${window.location.origin}/pagamento/recusado?token=${accessToken}`,
          }),
          signal: controller.signal,
        }
      );

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (response.ok && data.checkout_url) {
        window.location.href = data.checkout_url;
        return;
      }

      throw new Error(data.error || "Erro ao criar pagamento");
    } catch (error) {
      const message = error instanceof Error && error.name === "AbortError"
        ? "O pagamento demorou para responder. Tente novamente em instantes."
        : "Não foi possível iniciar o pagamento. Verifique os dados do cartão e tente novamente.";

      console.error("Payment processing error:", error);
      toast.error(message);
      setProcessing(false);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const ticket = TICKET_TYPES[inscrito.tipo_ingresso as keyof typeof TICKET_TYPES];
  const currentPrice = inscrito.tipo_ingresso === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice;

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-4">
      <div className="container-custom max-w-2xl">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Resumo do Pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h3 className="font-semibold text-lg">{EVENT_DATA.name}</h3>
              <p className="text-sm text-muted-foreground">{EVENT_DATA.date}</p>
              <p className="text-sm text-muted-foreground">{EVENT_DATA.location}</p>
            </div>
            
            <div className="border-t pt-4">
              <div className="flex justify-between mb-1">
                <span>Ingresso {ticket.name}</span>
                <span className="text-xs text-muted-foreground">Lote {lotInfo.lot}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                <span>Total</span>
                <span className="text-primary">R$ {currentPrice.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              <p><strong>Nome:</strong> {inscrito.nome}</p>
              <p><strong>E-mail:</strong> {inscrito.email}</p>
            </div>

            <Button 
              className="w-full" 
              size="lg"
              onClick={handleProcessPayment}
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Redirecionando ao Mercado Pago...
                </>
              ) : (
                `Pagar com Mercado Pago — R$ ${currentPrice.toFixed(2).replace('.', ',')}`
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
