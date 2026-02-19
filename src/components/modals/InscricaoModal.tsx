import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";

const BACKEND_URL = 'https://symposio-backend.loca.lt';
import { Loader2, BadgeCheck, Upload, ImageIcon } from "lucide-react";

type TicketKey = keyof typeof TICKET_TYPES;

interface LotInfo {
  lot: number;
  vipPrice: number;
  estudantePrice: number;
  remainingInLot: number;
  soldOut: boolean;
}

interface InscricaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedTicket?: keyof typeof TICKET_TYPES;
  lotInfo: LotInfo;
}

const formatPrice = (price: number) => {
  return price.toFixed(2).replace('.', ',');
};

export function InscricaoModal({ open, onOpenChange, preSelectedTicket, lotInfo }: InscricaoModalProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    cpf: "",
    nomeCracha: "",
    email: "",
    whatsapp: "",
    perfil: "",
    tipoIngresso: (preSelectedTicket || "estudante") as TicketKey,
  });
  const [carteirinhaFile, setCarteirinhaFile] = useState<File | null>(null);
  const [carteirinhaPreview, setCarteirinhaPreview] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (preSelectedTicket) {
      setFormData(prev => ({ ...prev, tipoIngresso: preSelectedTicket }));
    }
  }, [preSelectedTicket]);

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
    
    const cpfDigits = formData.cpf.replace(/\D/g, "");
    if (!formData.nome || !formData.cpf || !formData.email || !formData.whatsapp || !formData.perfil) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    if (cpfDigits.length !== 11) {
      toast({
        title: "CPF inválido",
        description: "Informe um CPF válido com 11 dígitos.",
        variant: "destructive",
      });
      return;
    }

    if (formData.tipoIngresso === "estudante" && !carteirinhaFile) {
      toast({
        title: "Carteirinha obrigatória",
        description: "Para ingresso estudante, é necessário anexar a foto da carteirinha.",
        variant: "destructive",
      });
      return;
    }


    setLoading(true);
    
    try {
      // 1. Obter preço atual do backend
      const priceResponse = await fetch(`${BACKEND_URL}/get_current_price`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'bypass-tunnel-reminder': 'true',
        },
        body: JSON.stringify({
          categoria: formData.tipoIngresso.toLowerCase(),
        }),
      });

      const priceData = await priceResponse.json();

      if (!priceResponse.ok || !priceData.disponivel) {
        toast({
          title: "Ingressos indisponíveis",
          description: priceData.error || "Este tipo de ingresso não está mais disponível.",
          variant: "destructive",
        });
        return;
      }

      console.log(`Preço atual: R$ ${priceData.preco} - Lote ${priceData.lote}`);

      // 2. Upload da carteirinha se for estudante
      let carteirinhaUrl: string | null = null;
      if (formData.tipoIngresso === "estudante" && carteirinhaFile) {
        const fileExt = carteirinhaFile.name.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("carteirinhas")
          .upload(fileName, carteirinhaFile, { contentType: carteirinhaFile.type });

        if (uploadError) {
          toast({
            title: "Erro no upload",
            description: "Não foi possível enviar a foto da carteirinha. Tente novamente.",
            variant: "destructive",
          });
          return;
        }

        const { data: urlData } = supabase.storage
          .from("carteirinhas")
          .getPublicUrl(uploadData.path);
        carteirinhaUrl = urlData.publicUrl;
      }

      // 3. Salvar inscrição no banco
      const { data, error } = await supabase.functions.invoke("create-inscricao", {
        body: {
          nome: formData.nome,
          nome_cracha: formData.nomeCracha || formData.nome.split(" ")[0],
          cpf: formData.cpf.replace(/\D/g, ""),
          email: formData.email,
          whatsapp: formData.whatsapp,
          perfil: formData.perfil,
          tipo_ingresso: formData.tipoIngresso,
          turnstile_token: "",
          carteirinha_url: carteirinhaUrl,
        },
      });

      if (error) throw error;
      
      if (data?.error) {
        toast({
          title: "Erro de validação",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      // 3. Criar pagamento no backend
      const paymentResponse = await fetch(`${BACKEND_URL}/create_payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'bypass-tunnel-reminder': 'true',
        },
        body: JSON.stringify({
          categoria: formData.tipoIngresso.toLowerCase(),
          customer_email: formData.email,
          customer_name: formData.nome,
          success_url: `${window.location.origin}/pagamento/aprovado`,
          failure_url: `${window.location.origin}/pagamento/recusado`,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (paymentResponse.ok && paymentData.checkout_url) {
        onOpenChange(false);
        window.location.href = paymentData.checkout_url;
      } else {
        throw new Error(paymentData.error || 'Erro ao criar pagamento');
      }
    } catch (error) {
      console.error("Error saving inscrito:", error);
      toast({
        title: "Erro",
        description: "Não foi possível processar sua inscrição. Tente novamente.",
        variant: "destructive",
      });
      
    } finally {
      setLoading(false);
    }
  };

  const selectedTicket = TICKET_TYPES[formData.tipoIngresso];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden p-4 sm:p-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Inscrição
          </DialogTitle>
          <DialogDescription>
            Preencha seus dados para realizar a inscrição no II Simpósio TEA & TDAH.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          {/* Dados pessoais */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome completo *</Label>
              <Input
                id="nome"
                placeholder="Seu nome completo"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                maxLength={100}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpf">CPF *</Label>
              <Input
                id="cpf"
                placeholder="000.000.000-00"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: formatCPF(e.target.value) })}
                maxLength={14}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nomeCracha" className="flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-muted-foreground" />
                Nome para o crachá
              </Label>
              <Input
                id="nomeCracha"
                placeholder="Como quer ser chamado(a)?"
                value={formData.nomeCracha}
                onChange={(e) => setFormData({ ...formData, nomeCracha: e.target.value.slice(0, 20) })}
                maxLength={20}
              />
              <p className="text-xs text-muted-foreground">
                Máximo 20 caracteres ({20 - formData.nomeCracha.length} restantes)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail *</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                maxLength={255}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp *</Label>
              <Input
                id="whatsapp"
                placeholder="(00) 00000-0000"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: formatWhatsApp(e.target.value) })}
                maxLength={16}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="perfil">Perfil *</Label>
              <Select
                value={formData.perfil}
                onValueChange={(value) => setFormData({ ...formData, perfil: value })}
              >
                <SelectTrigger id="perfil">
                  <SelectValue placeholder="Selecione seu perfil" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PERFIL_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tipo de ingresso */}
          <div className="space-y-3">
            <Label>Tipo de Ingresso *</Label>
            <RadioGroup
              value={formData.tipoIngresso}
              onValueChange={(value) => setFormData({ ...formData, tipoIngresso: value as TicketKey })}
              className="space-y-2 pr-1"
            >
              {Object.entries(TICKET_TYPES).map(([key, ticket]) => (
                <div 
                  key={key}
                  className={`p-3 sm:p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.tipoIngresso === key 
                      ? "border-primary bg-primary/5 shadow-sm" 
                      : "border-border hover:border-primary/30"
                  }`}
                  onClick={() => setFormData({ ...formData, tipoIngresso: key as TicketKey })}
                >
                  <div className="flex items-start gap-2 sm:gap-3">
                    <RadioGroupItem value={key} id={key} className="shrink-0 mt-1" />
                    <div className="flex-1 min-w-0 overflow-hidden">
                      <div className="flex items-baseline justify-between gap-1 sm:gap-2">
                        <Label htmlFor={key} className="cursor-pointer font-semibold shrink-0">
                          {ticket.name}
                        </Label>
                        <span className="font-bold text-primary whitespace-nowrap text-sm sm:text-base">
                          R$ {formatPrice(key === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice)}
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground block mt-0.5">
                        {ticket.description}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Upload de carteirinha para estudante */}
          {formData.tipoIngresso === "estudante" && (
            <div className="space-y-2 p-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <ImageIcon className="w-4 h-4" />
                Foto da Carteirinha de Estudante *
              </Label>
              <p className="text-xs text-muted-foreground">
                Envie uma foto legível da sua carteirinha de estudante válida para garantir o desconto.
              </p>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="carteirinha-upload"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium cursor-pointer hover:bg-primary/90 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  {carteirinhaFile ? "Trocar foto" : "Selecionar foto"}
                </label>
                <input
                  id="carteirinha-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) {
                        toast({
                          title: "Arquivo muito grande",
                          description: "A foto deve ter no máximo 5MB.",
                          variant: "destructive",
                        });
                        return;
                      }
                      setCarteirinhaFile(file);
                      setCarteirinhaPreview(URL.createObjectURL(file));
                    }
                  }}
                />
                {carteirinhaFile && (
                  <span className="text-xs text-muted-foreground truncate max-w-[150px]">
                    {carteirinhaFile.name}
                  </span>
                )}
              </div>
              {carteirinhaPreview && (
                <img
                  src={carteirinhaPreview}
                  alt="Preview da carteirinha"
                  className="mt-2 rounded-lg max-h-40 object-contain border"
                />
              )}
            </div>
          )}

          <Button
            type="submit" 
            className="w-full py-6 text-base font-semibold rounded-xl" 
            size="lg" 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              `Continuar para pagamento — R$ ${formatPrice(formData.tipoIngresso === "vip" ? lotInfo.vipPrice : lotInfo.estudantePrice)}`
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
