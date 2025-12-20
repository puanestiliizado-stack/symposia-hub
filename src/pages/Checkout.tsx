import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { TICKET_TYPES, EVENT_DATA } from "@/lib/constants";
import { CreditCard, QrCode, Loader2, ArrowLeft } from "lucide-react";

export default function Checkout() {
  // Now using access_token instead of inscritoId for security
  const { inscritoId: accessToken } = useParams();
  const navigate = useNavigate();
  const [inscrito, setInscrito] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "cartao">("pix");

  useEffect(() => {
    const fetchInscrito = async () => {
      if (!accessToken) return;
      
      // Use edge function to fetch inscrito by access_token
      const { data, error } = await supabase.functions.invoke("get-inscrito", {
        body: {},
        headers: {},
      });
      
      // Since we can't pass query params easily, let's use a GET-style approach
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-inscrito?access_token=${accessToken}`,
        {
          headers: {
            "Content-Type": "application/json",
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
      setLoading(false);
    };
    
    fetchInscrito();
  }, [accessToken, navigate]);

  const handleProcessPayment = async () => {
    setProcessing(true);
    
    try {
      // Use edge function for server-side payment processing
      const { data, error } = await supabase.functions.invoke("process-payment", {
        body: {
          access_token: accessToken,
          metodo: paymentMethod,
        },
      });

      if (error) throw error;
      
      if (data?.error) {
        console.error("Payment error:", data.error);
        setProcessing(false);
        return;
      }
      
      // Navigate to thank you page using access_token
      navigate(`/obrigado/${accessToken}`);
    } catch (error) {
      console.error("Payment processing error:", error);
      setProcessing(false);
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

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-4">
      <div className="container-custom max-w-4xl">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Order Summary */}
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
                <div className="flex justify-between mb-2">
                  <span>Ingresso {ticket.name}</span>
                  <span>R$ {inscrito.valor.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span className="text-primary">R$ {inscrito.valor.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                <p><strong>Nome:</strong> {inscrito.nome}</p>
                <p><strong>E-mail:</strong> {inscrito.email}</p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Forma de Pagamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <button
                  onClick={() => setPaymentMethod("pix")}
                  className={`w-full p-4 rounded-lg border flex items-center gap-4 transition-colors ${
                    paymentMethod === "pix" 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <QrCode className="w-8 h-8 text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">Pix</p>
                    <p className="text-sm text-muted-foreground">Pagamento instantâneo</p>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod("cartao")}
                  className={`w-full p-4 rounded-lg border flex items-center gap-4 transition-colors ${
                    paymentMethod === "cartao" 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <CreditCard className="w-8 h-8 text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">Cartão de Crédito</p>
                    <p className="text-sm text-muted-foreground">Parcele em até 3x</p>
                  </div>
                </button>
              </div>

              {paymentMethod === "pix" && (
                <div className="p-6 bg-muted rounded-lg text-center">
                  <div className="w-32 h-32 bg-foreground/10 mx-auto mb-4 rounded-lg flex items-center justify-center">
                    <QrCode className="w-20 h-20 text-foreground/30" />
                  </div>
                  <p className="text-sm text-muted-foreground">QR Code Simulado</p>
                </div>
              )}

              {paymentMethod === "cartao" && (
                <div className="space-y-3">
                  <input 
                    placeholder="Número do cartão" 
                    className="w-full p-3 border rounded-lg bg-background"
                    defaultValue="4111 1111 1111 1111"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input 
                      placeholder="Validade" 
                      className="p-3 border rounded-lg bg-background"
                      defaultValue="12/26"
                    />
                    <input 
                      placeholder="CVV" 
                      className="p-3 border rounded-lg bg-background"
                      defaultValue="123"
                    />
                  </div>
                </div>
              )}

              <div className="bg-secondary/50 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  🧪 Ambiente de Testes
                </p>
                <p className="text-xs text-muted-foreground">
                  Este é um pagamento simulado para fins de demonstração.
                </p>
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
                    Processando...
                  </>
                ) : (
                  `Simular Pagamento - R$ ${inscrito.valor.toFixed(2)}`
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
