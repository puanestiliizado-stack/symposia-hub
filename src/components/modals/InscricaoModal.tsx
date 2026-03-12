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
import { Loader2, Upload, X, User, Mail, Phone, CreditCard, BadgeCheck, Ticket } from "lucide-react";

interface InscricaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedTicket: keyof typeof TICKET_TYPES;
  lotInfo: {
    lot: number;
    vipPrice: number;
    estudantePrice: number;
    totalSold: number;
    totalCapacity: number;
    remainingInLot: number;
    soldOut: boolean;
  };
}

export function InscricaoModal({
  open,
  onOpenChange,
  preSelectedTicket,
  lotInfo,
}: InscricaoModalProps) {
  const [loading, setLoading] = useState(false);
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

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setFormData({
        nome: "",
        email: "",
        whatsapp: "",
        cpf: "",
        nome_cracha: "",
        perfil: "",
        tipo_ingresso: preSelectedTicket as string,
      });
      setHasCarteirinha(false);
      setCarteirinhaName(null);
      carteirinhaFileRef.current = null;
    }
  }, [open, preSelectedTicket]);

  const currentPrice =
    formData.tipo_ingresso === "vip"
      ? lotInfo.vipPrice
      : lotInfo.estudantePrice;

  const isEstudante = formData.tipo_ingresso === "estudante";

  const handleCarteirinhaUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    const MAX_SIZE = 5 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      toast({ title: "Arquivo muito grande", description: "O tamanho máximo é 5MB.", variant: "destructive" });
      e.target.value = "";
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast({ title: "Formato inválido", description: "Envie uma imagem JPG, PNG, WebP ou PDF.", variant: "destructive" });
      e.target.value = "";
      return;
    }

    carteirinhaFileRef.current = file;
    setCarteirinhaName(file.name);
    setHasCarteirinha(true);
  }, [toast]);

  const formatWhatsApp = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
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
    const timeoutId = window.setTimeout(() => controller.abort(), FUNCTION_TIMEOUT_MS);

    try {
      // Check if user is logged in to link inscription
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      };
      if (session?.user?.id) {
        headers["x-user-id"] = session.user.id;
      }

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-inscricao`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") || "";
      const responseData = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (!response.ok) {
        throw new Error(responseData?.error || "Não foi possível processar sua inscrição.");
      }

      return responseData;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!formData.nome || !formData.email || !formData.whatsapp || !formData.cpf || !formData.perfil) {
      toast({ title: "Campos obrigatórios", description: "Preencha todos os campos obrigatórios.", variant: "destructive" });
      return;
    }

    if (isEstudante && !hasCarteirinha) {
      toast({ title: "Comprovante obrigatório", description: "Envie a carteirinha de estudante ou declaração escolar.", variant: "destructive" });
      return;
    }

    setLoading(true);

    // Garante o repaint do botão/loading antes de processar arquivo maior no mobile
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    try {
      let carteirinhaData = null;
      if (hasCarteirinha && carteirinhaFileRef.current) {
        const file = carteirinhaFileRef.current;
        const base64 = await fileToBase64(file);
        carteirinhaData = { base64, contentType: file.type, fileName: file.name };
      }

      const data = await invokeCreateInscricao({
        nome: formData.nome,
        email: formData.email,
        whatsapp: formData.whatsapp,
        cpf: formData.cpf,
        nome_cracha: formData.nome_cracha || formData.nome.split(" ")[0],
        perfil: formData.perfil,
        tipo_ingresso: formData.tipo_ingresso,
        carteirinha: carteirinhaData,
      });

      if (data?.error) {
        toast({ title: "Erro", description: data.error, variant: "destructive" });
        return;
      }

      toast({ title: "Inscrição realizada!", description: "Redirecionando para o pagamento..." });
      onOpenChange(false);

      if (data?.access_token) {
        navigate(`/checkout/${data.access_token}`);
      }
    } catch (error) {
      const message = error instanceof Error && error.name === "AbortError"
        ? "A inscrição demorou para responder. Tente novamente em instantes."
        : error instanceof Error && error.message
          ? error.message
          : "Não foi possível completar sua inscrição. Tente novamente.";

      console.error("Inscription error:", error);
      toast({ title: "Erro", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto p-0 gap-0 rounded-xl">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-primary to-primary/80 px-6 pt-6 pb-5 rounded-t-xl">
          <DialogHeader className="space-y-1.5">
            <DialogTitle className="font-display text-2xl text-primary-foreground">
              Inscrição
            </DialogTitle>
            <DialogDescription className="text-primary-foreground/70 text-sm leading-relaxed">
              Preencha seus dados para se inscrever. Após a inscrição você será redirecionado ao pagamento.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
          {/* Nome completo */}
          <div className="space-y-1.5">
            <Label htmlFor="insc-nome" className="text-sm font-medium flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-muted-foreground" />
              Nome completo <span className="text-destructive">*</span>
            </Label>
            <Input
              id="insc-nome"
              placeholder="Seu nome completo"
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              maxLength={100}
              required
              className="h-11"
            />
          </div>

          {/* E-mail */}
          <div className="space-y-1.5">
            <Label htmlFor="insc-email" className="text-sm font-medium flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-muted-foreground" />
              E-mail <span className="text-destructive">*</span>
            </Label>
            <Input
              id="insc-email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              maxLength={255}
              required
              className="h-11"
            />
          </div>

          {/* WhatsApp + CPF side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="insc-whatsapp" className="text-sm font-medium flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                WhatsApp <span className="text-destructive">*</span>
              </Label>
              <Input
                id="insc-whatsapp"
                placeholder="(00) 00000-0000"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: formatWhatsApp(e.target.value) })}
                maxLength={16}
                required
                className="h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="insc-cpf" className="text-sm font-medium flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-muted-foreground" />
                CPF <span className="text-destructive">*</span>
              </Label>
              <Input
                id="insc-cpf"
                placeholder="000.000.000-00"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: formatCPF(e.target.value) })}
                maxLength={14}
                required
                className="h-11"
              />
            </div>
          </div>

          {/* Nome no crachá */}
          <div className="space-y-1.5">
            <Label htmlFor="insc-cracha" className="text-sm font-medium flex items-center gap-1.5">
              <BadgeCheck className="w-3.5 h-3.5 text-muted-foreground" />
              Nome no crachá
              <span className="text-muted-foreground font-normal text-xs">(máx. 20 caracteres)</span>
            </Label>
            <Input
              id="insc-cracha"
              placeholder="Como deseja ser chamado"
              value={formData.nome_cracha}
              onChange={(e) => setFormData({ ...formData, nome_cracha: e.target.value })}
              maxLength={20}
              className="h-11"
            />
          </div>

          {/* Perfil + Tipo ingresso side by side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="insc-perfil" className="text-sm font-medium">
                Perfil <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.perfil}
                onValueChange={(value) => setFormData({ ...formData, perfil: value })}
              >
                <SelectTrigger id="insc-perfil" className="h-11">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PERFIL_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="insc-ingresso" className="text-sm font-medium flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-muted-foreground" />
                Ingresso <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.tipo_ingresso}
                onValueChange={(value) => {
                  setFormData({ ...formData, tipo_ingresso: value });
                  if (value !== "estudante") {
                    carteirinhaFileRef.current = null;
                    setHasCarteirinha(false);
                    setCarteirinhaName(null);
                  }
                }}
              >
                <SelectTrigger id="insc-ingresso" className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TICKET_TYPES).map(([key, ticket]) => (
                    <SelectItem key={key} value={key}>{ticket.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Upload carteirinha for estudante */}
          {isEstudante && (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                Comprovante de estudante <span className="text-destructive">*</span>
              </Label>
              {hasCarteirinha ? (
                <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg text-sm border border-border">
                  <Upload className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate flex-1 text-foreground">{carteirinhaName}</span>
                  <button
                    type="button"
                    onClick={() => { carteirinhaFileRef.current = null; setHasCarteirinha(false); setCarteirinhaName(null); }}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-accent/30 transition-all">
                  <Upload className="w-5 h-5 text-muted-foreground mb-1.5" />
                  <span className="text-xs text-muted-foreground text-center leading-relaxed">
                    Carteirinha ou declaração escolar
                    <br />
                    <span className="text-[10px]">(JPG, PNG, PDF — máx. 5MB)</span>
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

          {/* Separator */}
          <div className="border-t border-border" />

          {/* Lot and price info */}
          <div className="flex items-center justify-between p-4 bg-accent/40 rounded-xl border border-border">
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                Lote {lotInfo.lot}
              </span>
              <span className="text-sm font-medium text-foreground">
                {formData.tipo_ingresso === "vip" ? "Geral (Inteira)" : "Estudante (Meia)"}
              </span>
              {lotInfo.remainingInLot <= 20 && !lotInfo.soldOut && (
                <span className="text-xs text-amber-600 mt-0.5">
                  ⚠️ Restam {lotInfo.remainingInLot} vagas
                </span>
              )}
            </div>
            <span className="font-bold text-primary text-xl">
              R$ {currentPrice.toFixed(2).replace(".", ",")}
            </span>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full text-base font-semibold h-12"
            disabled={loading || (isEstudante && !hasCarteirinha)}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              `Inscrever-se — R$ ${currentPrice.toFixed(2).replace(".", ",")}`
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
