import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { TICKET_TYPES } from "@/lib/constants";
import { Loader2, ArrowLeft, Tag, Check, X, QrCode, CreditCard, Zap, ShieldCheck } from "lucide-react";
import { FLASH_OFFER_COUPONS, FLASH_OFFER_PRICE } from "@/hooks/useFlashOffer";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const FLASH_COUPON_CODES = new Set(Object.values(FLASH_OFFER_COUPONS).map((c) => c.toUpperCase()));
const formatBRL = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);

interface Registration {
  id: string;
  nome: string;
  email: string;
  tipo_ingresso: string;
  valor: number;
  status_pagamento: string;
  cupom_codigo?: string | null;
  desconto_percentual?: number;
}
type CouponResult = { valid?: boolean; desconto_percentual?: number };

export default function Checkout() {
  const { inscritoId: accessToken } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [inscrito, setInscrito] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const processingRef = useRef(false);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "cartao">("pix");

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
        if (inscritoData.cupom_codigo) {
          setCupomApplied({ codigo: inscritoData.cupom_codigo, desconto_percentual: Number(inscritoData.desconto_percentual) });
        }
      } catch (error) {
        console.error("Error fetching inscrito:", error);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    
    fetchInscrito();
  }, [accessToken, navigate]);

  const urlCupomTried = useRef(false);
  // Auto-apply cupom from URL (?cupom=XYZ) once inscrito is loaded
  useEffect(() => {
    const urlCupom = searchParams.get("cupom");
    if (!urlCupom || !inscrito || cupomApplied || cupomLoading || urlCupomTried.current) return;
    urlCupomTried.current = true;
    (async () => {
      setCupomLoading(true);
      try {
        const { data } = await supabase.rpc("validate_cupom", {
          p_codigo: urlCupom.toUpperCase(),
          p_tipo_ingresso: inscrito.tipo_ingresso,
          p_access_token: accessToken || "",
        });
        const result = data as CouponResult;
        if (result?.valid) {
          setCupomApplied({ codigo: urlCupom.toUpperCase(), desconto_percentual: Number(result.desconto_percentual) });
          toast.success(`Cupom ${urlCupom.toUpperCase()} aplicado automaticamente!`);
        }
      } catch {
        // silencioso — usuário pode tentar manualmente
      } finally {
        setCupomLoading(false);
      }
    })();
  }, [inscrito, searchParams, cupomApplied, cupomLoading, accessToken]);

  const handleApplyCupom = async () => {
    const code = cupomCode.trim().toUpperCase();
    if (!code) return;

    setCupomLoading(true);
    setCupomError("");

    try {
      const { data, error } = await supabase.rpc("validate_cupom", {
        p_codigo: code,
        p_tipo_ingresso: inscrito?.tipo_ingresso || "",
        p_access_token: accessToken || "",
      });

      if (error || !data) {
        setCupomError("Erro ao validar cupom.");
        return;
      }

      const result = data as CouponResult;

      if (!result.valid) {
        setCupomError("Cupom inválido, expirado ou não aplicável ao seu ingresso.");
        return;
      }

      setCupomApplied({ codigo: code, desconto_percentual: Number(result.desconto_percentual) });
      toast.success(`Cupom ${code} aplicado! ${result.desconto_percentual}% de desconto.`);
    } catch {
      setCupomError("Erro ao validar cupom.");
    } finally {
      setCupomLoading(false);
    }
  };

  const handleRemoveCupom = () => {
    if (inscrito?.cupom_codigo) return;
    setCupomApplied(null);
    setCupomCode("");
    setCupomError("");
  };

  const handleProcessPayment = async () => {
    if (!inscrito || !accessToken || processingRef.current || cupomLoading) return;
    processingRef.current = true;
    setProcessing(true);

    try {
      console.log("[Checkout] Iniciando pagamento:", { tipo: inscrito.tipo_ingresso, metodo: paymentMethod, valor: finalPrice });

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
            payment_method: paymentMethod,
          }),
        }
      );

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      console.log("[Checkout] Resposta do backend:", { status: response.status, data });

      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar pagamento");
      }

      // Free ticket via coupon
      if (data.free && data.redirect_url) {
        console.log("[Checkout] Ingresso gratuito, redirecionando:", data.redirect_url);
        toast.success("Ingresso gratuito confirmado! Redirecionando...");
        window.location.href = data.redirect_url;
        return;
      }

      // Paid ticket — redirect to Mercado Pago
      if (data.checkout_url) {
        const url = data.checkout_url;
        if (typeof url !== "string" || !url.startsWith("http")) {
          throw new Error("URL de checkout inválida recebida do servidor.");
        }
        console.log("[Checkout] Redirecionando para pagamento:", url);
        window.location.href = url;
        return;
      }

      throw new Error("Resposta inesperada do servidor de pagamento.");
    } catch (error) {
      console.error("[Checkout] Erro no pagamento:", error);
      const message = error instanceof Error
        ? error.message
        : "Não foi possível iniciar o pagamento. Tente novamente.";
      toast.error(message);
    } finally {
      processingRef.current = false;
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

  if (!inscrito) {
    navigate("/");
    return null;
  }

  const ticket = TICKET_TYPES[inscrito.tipo_ingresso as keyof typeof TICKET_TYPES] || TICKET_TYPES.vip;
  // The registered value is the server-defined price that will actually be charged
  const basePrice = Number(inscrito.valor);

  // Flash offer detected by registered price (server-side gated in create-inscricao)
  const inscritoValor = Number(inscrito.valor);
  const isFlashOffer = Math.abs(inscritoValor - FLASH_OFFER_PRICE) < 0.01
    || (!!cupomApplied && FLASH_COUPON_CODES.has(cupomApplied.codigo.toUpperCase()));
  const cupomDiscount = cupomApplied ? Math.round(basePrice * (cupomApplied.desconto_percentual / 100) * 100) / 100 : 0;
  const finalPrice = Math.round((basePrice - cupomDiscount) * 100) / 100;

  // Hide ticket category name when flash offer is active — show only "Ingresso"
  const ingressoLabel = isFlashOffer ? "Ingresso" : `Ingresso ${ticket.name}`;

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

        {isFlashOffer && (
          <div className="mb-6 rounded-2xl border-2 border-primary/40 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 shadow-[0_8px_30px_-12px_hsl(var(--primary)/0.4)]">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground mb-1.5">
                  <Zap className="w-3 h-3" /> Oferta-relâmpago aplicada
                </div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-foreground leading-tight">
                  Seu ingresso está com valor promocional ativo
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Hoje você está garantindo sua participação por apenas{" "}
                  <span className="font-bold text-foreground">{formatBRL(FLASH_OFFER_PRICE)}</span>.
                </p>
              </div>
            </div>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="font-display">Resumo do Pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h3 className="font-semibold text-lg">III Simpósio Piauiense de TEA & TDAH</h3>
              <p className="text-sm text-muted-foreground">20 de junho de 2027</p>
              <p className="text-sm text-muted-foreground">Teresina–PI • local completo a divulgar</p>
            </div>

            {/* Payment method selection */}
            <div className="border rounded-lg p-4 space-y-3">
              <label className="text-sm font-semibold">Forma de pagamento</label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(v) => setPaymentMethod(v as "pix" | "cartao")}
                className="grid gap-3"
              >
                <Label
                  htmlFor="pix"
                  className={`flex items-center gap-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    paymentMethod === "pix"
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-muted hover:border-muted-foreground/30"
                  }`}
                >
                  <RadioGroupItem value="pix" id="pix" />
                  <QrCode className="w-6 h-6 text-primary shrink-0" />
                  <div className="flex-1">
                    <span className="font-semibold">PIX</span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Pagamento instantâneo • Aprovação imediata
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold">{formatBRL(finalPrice)}</span>
                  </div>
                </Label>

                <Label
                  htmlFor="cartao"
                  className={`flex items-center gap-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    paymentMethod === "cartao"
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-muted hover:border-muted-foreground/30"
                  }`}
                >
                  <RadioGroupItem value="cartao" id="cartao" />
                  <CreditCard className="w-6 h-6 text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <span className="font-semibold">Cartão de Crédito</span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Em até 6x • juros das parcelas calculados pelo Mercado Pago
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold">{formatBRL(finalPrice)}</span>
                  </div>
                </Label>
              </RadioGroup>
            </div>
            
            <div className="border-t pt-4">
              <div className="flex justify-between mb-1">
                <span>{ingressoLabel}</span>
                {isFlashOffer && (
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                    Promocional
                  </span>
                )}
              </div>

              {!isFlashOffer && (
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatBRL(basePrice)}</span>
                </div>
              )}

              {cupomApplied && !isFlashOffer && (
                <div className="flex justify-between text-sm text-primary mt-1">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Cupom {cupomApplied.codigo}
                  </span>
                  <span>- {formatBRL(cupomDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between font-bold text-xl border-t pt-3 mt-3">
                <span>Total a pagar</span>
                <span className="text-primary">{formatBRL(finalPrice)}</span>
              </div>
              {isFlashOffer && (
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  Valor final confirmado antes do pagamento.
                </p>
              )}
            </div>

            {/* Cupom input — escondido durante oferta-relâmpago */}
            {!isFlashOffer && (
            <div className="border rounded-lg p-4 space-y-2">
              <label className="text-sm font-medium flex items-center gap-1.5">
                <Tag className="w-4 h-4" />
                Cupom de desconto
              </label>
              {cupomApplied ? (
                <div className="flex items-center justify-between bg-primary/10 border border-primary/30 rounded-md px-3 py-2">
                  <span className="text-sm text-primary flex items-center gap-1.5 font-medium">
                    <Check className="w-4 h-4" />
                    {cupomApplied.codigo} aplicado ({cupomApplied.desconto_percentual}% off)
                  </span>
                  <Button variant="ghost" size="icon" aria-label="Remover cupom" disabled={!!inscrito.cupom_codigo} onClick={handleRemoveCupom} className="text-primary hover:text-destructive transition-colors">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Digite seu cupom exclusivo"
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
                  <p className="text-xs text-muted-foreground">
                    Pré-inscritos contemplados com o benefício de 15% recebem um cupom individual.
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Grupos podem solicitar cupom exclusivo ao suporte via WhatsApp.
                  </p>
                </>
              )}
              {cupomError && <p className="text-sm text-destructive">{cupomError}</p>}
              {inscrito.cupom_codigo && <p className="text-xs text-muted-foreground">O cupom vinculado à inscrição será mantido nas próximas tentativas de pagamento.</p>}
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
              disabled={processing || cupomLoading || inscrito.status_pagamento === 'aprovado' || !Number.isFinite(finalPrice)}
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Redirecionando ao pagamento...
                </>
              ) : (
                <>
                  {paymentMethod === "pix" ? (
                    <QrCode className="w-4 h-4 mr-2" />
                  ) : (
                    <CreditCard className="w-4 h-4 mr-2" />
                  )}
                  Pagar — {formatBRL(finalPrice)}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
