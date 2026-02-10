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
import { Loader2, BadgeCheck } from "lucide-react";
import { Turnstile, useTurnstile } from "@/components/ui/turnstile";

type TicketKey = keyof typeof TICKET_TYPES;

interface InscricaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedTicket?: keyof typeof TICKET_TYPES;
}

const formatPrice = (price: number) => {
  return price.toFixed(2).replace('.', ',');
};

export function InscricaoModal({ open, onOpenChange, preSelectedTicket }: InscricaoModalProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    nomeCracha: "",
    email: "",
    whatsapp: "",
    perfil: "",
    tipoIngresso: (preSelectedTicket || "estudante") as TicketKey,
  });
  const { toast } = useToast();
  const turnstile = useTurnstile();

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome || !formData.email || !formData.whatsapp || !formData.perfil) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    if (!turnstile.token) {
      toast({
        title: "Verificação necessária",
        description: "Por favor, complete a verificação de segurança.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("create-inscricao", {
        body: {
          nome: formData.nome,
          nome_cracha: formData.nomeCracha || formData.nome.split(" ")[0],
          email: formData.email,
          whatsapp: formData.whatsapp,
          perfil: formData.perfil,
          tipo_ingresso: formData.tipoIngresso,
          turnstile_token: turnstile.token,
        },
      });

      if (error) throw error;
      
      if (data?.error) {
        toast({
          title: "Erro de validação",
          description: data.error,
          variant: "destructive",
        });
        turnstile.reset();
        return;
      }

      onOpenChange(false);
      navigate(`/checkout/${data.access_token}`);
    } catch (error) {
      console.error("Error saving inscrito:", error);
      toast({
        title: "Erro",
        description: "Não foi possível processar sua inscrição. Tente novamente.",
        variant: "destructive",
      });
      turnstile.reset();
    } finally {
      setLoading(false);
    }
  };

  const selectedTicket = TICKET_TYPES[formData.tipoIngresso];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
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
              className="space-y-2"
            >
              {Object.entries(TICKET_TYPES).map(([key, ticket]) => (
                <div 
                  key={key}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.tipoIngresso === key 
                      ? "border-primary bg-primary/5 shadow-sm" 
                      : "border-border hover:border-primary/30"
                  }`}
                  onClick={() => setFormData({ ...formData, tipoIngresso: key as TicketKey })}
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value={key} id={key} />
                    <Label htmlFor={key} className="cursor-pointer">
                      <span className="font-semibold">{ticket.name}</span>
                      <span className="text-sm text-muted-foreground block">
                        {ticket.description}
                      </span>
                    </Label>
                  </div>
                  <span className="font-bold text-primary whitespace-nowrap">
                    R$ {formatPrice(ticket.price)}
                  </span>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex justify-center py-2">
            <Turnstile
              onVerify={turnstile.handleVerify}
              onError={turnstile.handleError}
              onExpire={turnstile.handleExpire}
              theme="auto"
              size="normal"
            />
          </div>

          {turnstile.error && (
            <p className="text-sm text-destructive text-center">
              Erro na verificação. Por favor, tente novamente.
            </p>
          )}

          <Button 
            type="submit" 
            className="w-full py-6 text-base font-semibold rounded-xl" 
            size="lg" 
            disabled={loading || !turnstile.isVerified}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              `Continuar para pagamento — R$ ${formatPrice(selectedTicket.price)}`
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
