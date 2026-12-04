import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { TICKET_TYPES, PERFIL_LABELS } from "@/lib/constants";
import type { LotInfo } from "@/hooks/useLotInfo";
import { useEventDateRules } from "@/hooks/useEventDateRules";
import { useFlashOffer, FLASH_OFFER_PRICE } from "@/hooks/useFlashOffer";
import { InscricaoAuthStep } from "@/components/modals/InscricaoAuthStep";
import { AindaDaTempoNotice } from "@/components/landing/AindaDaTempoNotice";
import {
  Loader2,
  Upload,
  X,
  ArrowRight,
  Shield,
  Clock,
  Sparkles,
  ShieldCheck,
  Lock,
  BadgeCheck,
} from "lucide-react";

interface InscricaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedTicket: keyof typeof TICKET_TYPES;
  lotInfo: LotInfo;
  autoCoupon?: string;
}

export function InscricaoModal({
  open,
  onOpenChange,
  preSelectedTicket,
  lotInfo,
  autoCoupon,
}: InscricaoModalProps) {
  const [loading, setLoading] = useState(false);
  const [showCracha, setShowCracha] = useState(false);
  const [hasCarteirinha, setHasCarteirinha] = useState(false);
  const [carteirinhaName, setCarteirinhaName] = useState<string | null>(null);
  const carteirinhaFileRef = useRef<File | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    whatsapp: "",
    cpf: "",
    nome_cracha: "",
    perfil: "",
    tipo_ingresso: preSelectedTicket as string,
  });
  const { toast } = useToast();
  const navigate = useNavigate();
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const loadAuth = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    const u = data.user;
    setAuthEmail(u?.email?.toLowerCase() ?? null);
    if (u?.email) {
      const meta = (u.user_metadata || {}) as Record<string, string>;
      const email = u.email.toLowerCase();
      setFormData((f) => ({ ...f, email, nome: f.nome || meta.full_name || meta.name || "" }));
    }
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    loadAuth();
    const { data: sub } = supabase.auth.onAuthStateChange(() => { setTimeout(loadAuth, 0); });
    return () => sub.subscription.unsubscribe();
  }, [open, loadAuth]);

  useEffect(() => {
    if (open) {
      setFormData({
        nome: "",
        email: authEmail ?? "",
        whatsapp: "",
        cpf: "",
        nome_cracha: "",
        perfil: "",
        tipo_ingresso: preSelectedTicket as string,
      });
      setHasCarteirinha(false);
      setCarteirinhaName(null);
      carteirinhaFileRef.current = null;
      setShowCracha(false);
    }
  }, [open, preSelectedTicket]);

  const { isPriceUpdated, unifiedPrice } = useEventDateRules();
  const flash = useFlashOffer();
  const flashActive = flash.active;

  const currentPrice = flashActive
    ? FLASH_OFFER_PRICE
    : isPriceUpdated
      ? unifiedPrice
      : (formData.tipo_ingresso === "vip"
          ? lotInfo.vipPrice
          : lotInfo.estudantePrice);

  const isEstudante = !flashActive && formData.tipo_ingresso === "estudante";

  const handleCarteirinhaUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const ALLOWED_TYPES = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/pdf",
      ];
      const MAX_SIZE = 5 * 1024 * 1024;

      if (file.size > MAX_SIZE) {
        toast({
          title: "Arquivo muito grande",
          description: "O tamanho máximo é 5MB.",
          variant: "destructive",
        });
        e.target.value = "";
        return;
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        toast({
          title: "Formato inválido",
          description: "Envie uma imagem JPG, PNG, WebP ou PDF.",
          variant: "destructive",
        });
        e.target.value = "";
        return;
      }

      carteirinhaFileRef.current = file;
      setCarteirinhaName(file.name);
      setHasCarteirinha(true);
    },
    [toast]
  );

  const formatWhatsApp = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6)
      return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9)
      return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  const FUNCTION_TIMEOUT_MS = 25000;

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string | null;
        if (!result || !result.includes(",")) {
          reject(new Error("Falha ao processar arquivo"));
          return;
        }
        resolve(result.split(",")[1]);
      };
      reader.onerror = () => reject(new Error("Erro na leitura do arquivo"));
      reader.readAsDataURL(file);
    });
  };

  const invokeCreateInscricao = async (payload: Record<string, unknown>) => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      FUNCTION_TIMEOUT_MS
    );

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-inscricao`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
          signal: controller.signal,
        }
      );

      const contentType = response.headers.get("content-type") || "";
      const responseData = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (response.status === 409 && responseData?.access_token) {
        return responseData;
      }
      if (!response.ok) {
        throw new Error(
          responseData?.error || "Não foi possível processar sua inscrição."
        );
      }

      return responseData;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (
      !formData.nome ||
      !formData.email ||
      !formData.whatsapp ||
      !formData.cpf ||
      !formData.perfil
    ) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    if (isEstudante && !hasCarteirinha) {
      toast({
        title: "Comprovante obrigatório",
        description:
          "Envie a carteirinha de estudante ou declaração escolar.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve())
    );

    try {
      let carteirinhaData = null;
      if (hasCarteirinha && carteirinhaFileRef.current) {
        const file = carteirinhaFileRef.current;
        const base64 = await fileToBase64(file);
        carteirinhaData = {
          base64,
          contentType: file.type,
          fileName: file.name,
        };
      }

      const data = await invokeCreateInscricao({
        nome: formData.nome,
        email: formData.email,
        whatsapp: formData.whatsapp,
        cpf: formData.cpf,
        nome_cracha: formData.nome_cracha || formData.nome.split(" ")[0],
        perfil: formData.perfil,
        tipo_ingresso: flashActive ? "vip" : formData.tipo_ingresso,
        flash_offer: flashActive,
        carteirinha: carteirinhaData,
      });

      if (data?.error && !data?.duplicate) {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      if (data?.duplicate) {
        if (!data.access_token) throw new Error(data.error || 'Acesse sua inscrição pela Minha Área.');
        if (data.tipo_ingresso && data.tipo_ingresso !== formData.tipo_ingresso) {
          const name = data.tipo_ingresso === 'estudante' ? 'Estudante' : 'Geral';
          const value = Number(data.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
          if (!window.confirm(`Sua inscrição pendente é ${name}, no valor original de ${value}. A modalidade selecionada agora não será aplicada. Deseja continuar com a inscrição anterior? Para alterar a modalidade, fale com o suporte.`)) return;
        }
        toast({ title: "Inscrição já iniciada", description: data.error });
        onOpenChange(false);
        navigate(`/checkout/${data.access_token}${autoCoupon ? `?cupom=${encodeURIComponent(autoCoupon)}` : ""}`);
        return;
      }

      toast({
        title: "Inscrição realizada!",
        description: "Redirecionando para o pagamento...",
      });
      onOpenChange(false);

      if (data?.access_token) {
        navigate(`/checkout/${data.access_token}${autoCoupon ? `?cupom=${encodeURIComponent(autoCoupon)}` : ""}`);
      }
    } catch (error) {
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "A inscrição demorou para responder. Tente novamente em instantes."
          : error instanceof Error && error.message
            ? error.message
            : "Não foi possível completar sua inscrição. Tente novamente.";

      console.error("Inscription error:", error);
      toast({
        title: "Erro",
        description: message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-0 shadow-2xl">
        {/* Compact header */}
        <div className="px-6 pt-6 pb-4">
          <DialogHeader className="space-y-1 text-center">
            <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-foreground">
              Garanta sua vaga no simpósio
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Preencha seus dados e avance para garantir sua participação
            </DialogDescription>
          </DialogHeader>

          {/* Trust badges - inline */}
          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-muted-foreground/70">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Menos de 1 min
            </span>
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Dados protegidos
            </span>
          </div>
        </div>

        {!authChecked ? (
          <div className="flex justify-center pb-8"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : !authEmail ? (
          <InscricaoAuthStep onAuthenticated={loadAuth} />
        ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 px-6 pb-6">
          <AindaDaTempoNotice />
          {/* Ticket display: single fixed card during flash offer */}
          {flashActive ? (
            <div className="rounded-xl border-2 border-primary/40 bg-gradient-to-br from-primary/5 to-amber-500/10 p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-0.5">
                  Oferta-relâmpago
                </div>
                <div className="text-base font-semibold text-foreground">🎟️ Ingresso</div>
                <div className="text-xs text-muted-foreground mt-0.5">Valor do ingresso</div>
              </div>
              <div className="text-2xl font-bold text-primary">
                R$ {FLASH_OFFER_PRICE.toFixed(2).replace(".", ",")}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {(
                Object.entries(TICKET_TYPES) as [
                  keyof typeof TICKET_TYPES,
                  (typeof TICKET_TYPES)[keyof typeof TICKET_TYPES],
                ][]
              ).map(([key, ticket]) => {
                const price =
                  key === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice;
                const isSelected = formData.tipo_ingresso === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, tipo_ingresso: key });
                      if (key !== "estudante") {
                        carteirinhaFileRef.current = null;
                        setHasCarteirinha(false);
                        setCarteirinhaName(null);
                      }
                    }}
                    className={`relative flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border hover:border-muted-foreground/30 bg-card"
                    }`}
                  >
                    <span className="text-xs font-medium text-muted-foreground">
                      {key === "estudante" ? "🎓" : "👑"} {ticket.name}
                    </span>
                    <span
                      className={`text-lg font-bold mt-0.5 ${
                        isSelected ? "text-primary" : "text-foreground"
                      }`}
                    >
                      R$ {price.toFixed(2).replace(".", ",")}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Nome */}
          <div className="space-y-1">
            <Label htmlFor="insc-nome" className="text-sm font-medium">
              Nome completo <span className="text-destructive">*</span>
            </Label>
            <Input
              id="insc-nome"
              placeholder="Seu nome completo"
              value={formData.nome}
              onChange={(e) =>
                setFormData({ ...formData, nome: e.target.value })
              }
              maxLength={100}
              required
              className="h-12 rounded-xl text-base"
            />
          </div>

          {/* Collapsible nome no crachá */}
          {!showCracha && (
            <button
              type="button"
              onClick={() => setShowCracha(true)}
              className="text-xs text-primary hover:underline text-left -mt-1"
            >
              + Personalizar nome no crachá
            </button>
          )}
          {showCracha && (
            <div className="space-y-1 animate-fade-in">
              <Label htmlFor="insc-cracha" className="text-sm font-medium text-muted-foreground">
                Nome no crachá <span className="text-muted-foreground/60 text-xs font-normal">(máx. 20 caracteres)</span>
              </Label>
              <Input
                id="insc-cracha"
                placeholder="Como deseja ser chamado"
                value={formData.nome_cracha}
                onChange={(e) =>
                  setFormData({ ...formData, nome_cracha: e.target.value })
                }
                maxLength={20}
                className="h-12 rounded-xl text-base"
              />
            </div>
          )}

          {/* E-mail */}
          <div className="space-y-1">
            <Label htmlFor="insc-email" className="text-sm font-medium">
              E-mail <span className="text-destructive">*</span>
            </Label>
            <Input
              id="insc-email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              readOnly
              aria-readonly="true"
              maxLength={255}
              required
              className="h-12 rounded-xl text-base bg-muted"
            />
            <button type="button" className="text-xs text-muted-foreground underline" onClick={async () => { await supabase.auth.signOut(); setAuthEmail(null); }}>
              Não é você? Usar outro e-mail
            </button>
          </div>

          {/* WhatsApp */}
          <div className="space-y-1">
            <Label htmlFor="insc-whatsapp" className="text-sm font-medium">
              WhatsApp <span className="text-destructive">*</span>
            </Label>
            <Input
              id="insc-whatsapp"
              placeholder="(00) 00000-0000"
              value={formData.whatsapp}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  whatsapp: formatWhatsApp(e.target.value),
                })
              }
              maxLength={16}
              required
              className="h-12 rounded-xl text-base"
            />
          </div>

          {/* CPF */}
          <div className="space-y-1">
            <Label htmlFor="insc-cpf" className="text-sm font-medium">
              CPF <span className="text-destructive">*</span>
            </Label>
            <Input
              id="insc-cpf"
              placeholder="000.000.000-00"
              value={formData.cpf}
              onChange={(e) =>
                setFormData({ ...formData, cpf: formatCPF(e.target.value) })
              }
              maxLength={14}
              required
              className="h-12 rounded-xl text-base"
            />
          </div>

          {/* Perfil - optional feel */}
          <div className="space-y-1">
            <Label htmlFor="insc-perfil" className="text-sm font-medium">
              Você é <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.perfil}
              onValueChange={(value) =>
                setFormData({ ...formData, perfil: value })
              }
            >
              <SelectTrigger id="insc-perfil" className="h-12 rounded-xl text-base">
                <SelectValue placeholder="Selecione seu perfil" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                align="start"
                className="z-[9999]"
                sideOffset={4}
              >
                {Object.entries(PERFIL_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Upload carteirinha - estudante only */}
          {isEstudante && (
            <div className="space-y-1">
              <Label className="text-sm font-medium">
                Comprovante de estudante{" "}
                <span className="text-destructive">*</span>
              </Label>
              {hasCarteirinha ? (
                <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-xl text-sm border border-border">
                  <Upload className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate flex-1 text-foreground">
                    {carteirinhaName}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      carteirinhaFileRef.current = null;
                      setHasCarteirinha(false);
                      setCarteirinhaName(null);
                    }}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 hover:bg-accent/30 transition-all">
                  <Upload className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Carteirinha ou declaração{" "}
                    <span className="text-xs">(JPG, PNG, PDF)</span>
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    className="hidden"
                    onChange={handleCarteirinhaUpload}
                  />
                </label>
              )}
            </div>
          )}

          {/* Urgency badge */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {lotInfo.remainingInLot <= 50 && !lotInfo.soldOut && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-500/10 px-2.5 py-1 rounded-full">
                <Sparkles className="w-3 h-3" />
                Vagas limitadas
              </span>
            )}
          </div>

          {/* CTA Button */}
          <Button
            type="submit"
            size="lg"
            className="w-full h-14 text-base font-bold rounded-2xl bg-gradient-to-r from-primary to-accent hover:opacity-95 hover:shadow-lg transition-all duration-300 group mt-1"
            disabled={loading || (isEstudante && !hasCarteirinha)}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              <>
                Quero garantir minha vaga
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/70">
              <ShieldCheck className="w-3 h-3 text-primary/60" /> Compra segura
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/70">
              <Lock className="w-3 h-3 text-primary/60" /> Dados protegidos
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/70">
              <BadgeCheck className="w-3 h-3 text-primary/60" /> Confirmação garantida
            </span>
          </div>
        </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
