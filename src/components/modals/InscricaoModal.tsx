import { useState, useEffect, useCallback } from "react";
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
import { Loader2, Upload, X } from "lucide-react";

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
  const [uploading, setUploading] = useState(false);
  const [carteirinhaUrl, setCarteirinhaUrl] = useState<string | null>(null);
  const [carteirinhaName, setCarteirinhaName] = useState<string | null>(null);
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

  useEffect(() => {
    setFormData((prev) => ({ ...prev, tipo_ingresso: preSelectedTicket }));
  }, [preSelectedTicket]);

  const currentPrice =
    formData.tipo_ingresso === "vip"
      ? lotInfo.vipPrice
      : lotInfo.estudantePrice;

  const isEstudante = formData.tipo_ingresso === "estudante";

  const handleCarteirinhaUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    const MAX_SIZE = 5 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      toast({ title: "Arquivo muito grande", description: "O tamanho máximo é 5MB.", variant: "destructive" });
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast({ title: "Formato inválido", description: "Envie uma imagem JPG, PNG, WebP ou PDF.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      // Convert file to base64 to send via edge function (no direct storage access)
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setCarteirinhaUrl(JSON.stringify({ base64, contentType: file.type, fileName: file.name }));
      setCarteirinhaName(file.name);
    } catch {
      toast({ title: "Erro no upload", description: "Não foi possível processar a carteirinha.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome || !formData.email || !formData.whatsapp || !formData.cpf || !formData.perfil) {
      toast({ title: "Campos obrigatórios", description: "Preencha todos os campos obrigatórios.", variant: "destructive" });
      return;
    }

    if (isEstudante && !carteirinhaUrl) {
      toast({ title: "Comprovante obrigatório", description: "Envie a carteirinha de estudante ou declaração escolar.", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      // Parse carteirinha data if present (base64 encoded file)
      let carteirinhaData = null;
      if (carteirinhaUrl) {
        try {
          carteirinhaData = JSON.parse(carteirinhaUrl);
        } catch {
          carteirinhaData = null;
        }
      }

      const { data, error } = await supabase.functions.invoke("create-inscricao", {
        body: {
          nome: formData.nome,
          email: formData.email,
          whatsapp: formData.whatsapp,
          cpf: formData.cpf,
          nome_cracha: formData.nome_cracha || formData.nome.split(" ")[0],
          perfil: formData.perfil,
          tipo_ingresso: formData.tipo_ingresso,
          carteirinha: carteirinhaData,
        },
      });

      if (error) throw error;

      if (data?.error) {
        toast({ title: "Erro", description: data.error, variant: "destructive" });
        return;
      }

      toast({ title: "Inscrição realizada!", description: "Redirecionando para o pagamento..." });
      onOpenChange(false);

      if (data?.access_token) {
        navigate(`/checkout/${data.access_token}`);
      }
    } catch {
      toast({ title: "Erro", description: "Não foi possível completar sua inscrição. Tente novamente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Inscrição</DialogTitle>
          <DialogDescription>
            Preencha seus dados para se inscrever. Após a inscrição você será redirecionado ao pagamento via Mercado Pago.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="insc-nome" className="block text-sm font-medium">Nome completo *</Label>
            <Input
              id="insc-nome"
              placeholder="Seu nome completo"
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              maxLength={100}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="insc-email" className="block text-sm font-medium">E-mail *</Label>
            <Input
              id="insc-email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              maxLength={255}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <Label htmlFor="insc-whatsapp" className="block text-sm font-medium">WhatsApp *</Label>
              <Input
                id="insc-whatsapp"
                placeholder="(00) 00000-0000"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: formatWhatsApp(e.target.value) })}
                maxLength={16}
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="insc-cpf" className="block text-sm font-medium">CPF *</Label>
              <Input
                id="insc-cpf"
                placeholder="000.000.000-00"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: formatCPF(e.target.value) })}
                maxLength={14}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="insc-cracha" className="block text-sm font-medium">Nome no crachá (máx. 20 caracteres)</Label>
            <Input
              id="insc-cracha"
              placeholder="Como deseja ser chamado"
              value={formData.nome_cracha}
              onChange={(e) => setFormData({ ...formData, nome_cracha: e.target.value })}
              maxLength={20}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="insc-perfil" className="block text-sm font-medium">Perfil *</Label>
            <Select
              value={formData.perfil}
              onValueChange={(value) => setFormData({ ...formData, perfil: value })}
            >
              <SelectTrigger id="insc-perfil">
                <SelectValue placeholder="Selecione seu perfil" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PERFIL_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="insc-ingresso" className="block text-sm font-medium">Tipo de ingresso *</Label>
            <Select
              value={formData.tipo_ingresso}
              onValueChange={(value) => {
                setFormData({ ...formData, tipo_ingresso: value });
                if (value !== "estudante") {
                  setCarteirinhaUrl(null);
                  setCarteirinhaName(null);
                }
              }}
            >
              <SelectTrigger id="insc-ingresso">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TICKET_TYPES).map(([key, ticket]) => (
                  <SelectItem key={key} value={key}>{ticket.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Upload carteirinha for estudante */}
          {isEstudante && (
            <div className="flex flex-col gap-1">
              <Label className="block text-sm font-medium">Carteirinha de estudante ou declaração escolar/universitária *</Label>
              {carteirinhaUrl ? (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg text-sm">
                  <Upload className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate flex-1">{carteirinhaName}</span>
                  <button
                    type="button"
                    onClick={() => { setCarteirinhaUrl(null); setCarteirinhaName(null); }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors">
                  {uploading ? (
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                      <span className="text-sm text-muted-foreground text-center">Envie carteirinha ou declaração escolar (máx. 5MB)</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={handleCarteirinhaUpload}
                    disabled={uploading}
                  />
                </label>
              )}
            </div>
          )}

          {/* Lot and price info */}
          <div className="p-3 bg-muted rounded-lg text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Lote {lotInfo.lot} — {formData.tipo_ingresso === "vip" ? "Geral" : "Estudante"}</span>
              <span className="font-bold text-primary text-base">
                R$ {currentPrice.toFixed(2).replace(".", ",")}
              </span>
            </div>
            {lotInfo.remainingInLot <= 20 && !lotInfo.soldOut && (
              <p className="text-xs text-amber-600 mt-1">⚠️ Restam apenas {lotInfo.remainingInLot} ingressos neste lote!</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading || (isEstudante && !carteirinhaUrl)}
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
