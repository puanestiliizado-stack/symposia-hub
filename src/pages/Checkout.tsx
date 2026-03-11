import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TICKET_TYPES, EVENT_DATA } from "@/lib/constants";
import { Loader2, ArrowLeft, Tag, Check, X } from "lucide-react";
import { useLotInfo } from "@/hooks/useLotInfo";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function Checkout() {
  const { inscritoId: accessToken } = useParams();
  const navigate = useNavigate();
  const [inscrito, setInscrito] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const { lotInfo } = useLotInfo();

  const [cupomCode, setCupomCode] = useState("");
  const [cupomApplied, setCupomApplied] = useState<{ codigo: string; desconto_percentual: number } | null>(null);
  const [cupomLoading, setCupomLoading] = useState(false);
  const [cupomError, setCupomError] = useState("");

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

  const handleApplyCupom = async () => {
    const code = cupomCode.trim().toUpperCase();
    if (!code) return;

    setCupomLoading(true);
    setCupomError("");

    try {
      const { data, error } = await supabase
        .from("cupons" as any)
        .select("codigo, desconto_percentual, tipo_ingresso, limite_usos, usos_atuais, ativo")
        .eq("codigo", code)
        .eq("ativo", true)
        .single();

      if (error || !data) {
        setCupomError("Cupom inválido ou expirado.");
        return;
      }

      const cupom = data as any;

      if (cupom.tipo_ingresso !== inscrito?.tipo_ingresso) {
        setCupomError("Este cupom não é válido para o seu tipo de ingresso.");
        return;
      }

      if (cupom.usos_atuais >= cupom.limite_usos) {
        setCupomError("Este cupom já atingiu o limite de usos.");
        return;
      }

      setCupomApplied({ codigo: cupom.codigo, desconto_percentual: Number(cupom.desconto_percentual) });
      toast.success(`Cupom ${code} aplicado! ${cupom.desconto_percentual}% de desconto.`);
    } catch {
      setCupomError("Erro ao validar cupom.");
    } finally {
      setCupomLoading(false);
    }
  };

  const handleRemoveCupom = () => {
    setCupomApplied(null);
    setCupomCode("");
    setCupomError("");
  };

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
            cupom_codigo: cupomApplied?.codigo || null,
          }),
          signal: controller.signal,
        }
      );

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (response.ok && data.free && data.redirect_url) {
        toast.success("Ingresso gratuito confirmado! Redirecionando...");
        window.location.href = data.redirect_url;
        return;
      }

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
  const basePrice = inscrito.tipo_ingresso === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice;
  const discount = cupomApplied ? basePrice * (cupomApplied.desconto_percentual / 100) : 0;
  const finalPrice = basePrice - discount;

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
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>R$ {basePrice.toFixed(2).replace('.', ',')}</span>
              </div>

              {cupomApplied && (
                <div className="flex justify-between text-sm text-green-600 mt-1">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Cupom {cupomApplied.codigo} (-{cupomApplied.desconto_percentual}%)
                  </span>
                  <span>- R$ {discount.toFixed(2).replace('.', ',')}</span>
                </div>
              )}

              <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                <span>Total</span>
                <span className="text-primary">R$ {finalPrice.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>

            {/* Cupom input */}
            {inscrito.tipo_ingresso === "vip" && (
              <div className="border rounded-lg p-4 space-y-2">
                <label className="text-sm font-medium flex items-center gap-1.5">
                  <Tag className="w-4 h-4" />
                  Cupom de desconto
                </label>
                {cupomApplied ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-md px-3 py-2">
                    <span className="text-sm text-green-700 flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      {cupomApplied.codigo} aplicado ({cupomApplied.desconto_percentual}% off)
                    </span>
                    <button onClick={handleRemoveCupom} className="text-green-600 hover:text-red-500 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Digite seu cupom"
                      value={cupomCode}
                      onChange={(e) => {
                        setCupomCode(e.target.value.toUpperCase());
                        setCupomError("");
                      }}
                      className="uppercase"
                      maxLength={30}
                    />
                    <Button
                      variant="outline"
                      onClick={handleApplyCupom}
                      disabled={cupomLoading || !cupomCode.trim()}
                    >
                      {cupomLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Aplicar"}
                    </Button>
                  </div>
                )}
                {cupomError && <p className="text-sm text-destructive">{cupomError}</p>}
              </div>
            )}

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
                `Pagar com Mercado Pago — R$ ${finalPrice.toFixed(2).replace('.', ',')}`
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
