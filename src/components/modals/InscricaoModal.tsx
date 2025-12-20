import { useState } from "react";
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
import { Loader2 } from "lucide-react";
import { Turnstile, useTurnstile } from "@/components/ui/turnstile";

type TicketKey = keyof typeof TICKET_TYPES;

interface InscricaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preSelectedTicket?: keyof typeof TICKET_TYPES;
}

export function InscricaoModal({ open, onOpenChange, preSelectedTicket }: InscricaoModalProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<{
    nome: string;
    email: string;
    whatsapp: string;
    perfil: string;
    tipoIngresso: TicketKey;
  }>({
    nome: "",
    email: "",
    whatsapp: "",
    perfil: "",
    tipoIngresso: preSelectedTicket || "profissional",
  });
  const { toast } = useToast();
  const turnstile = useTurnstile();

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
      // Use edge function for server-side validation and price calculation
      const { data, error } = await supabase.functions.invoke("create-inscricao", {
        body: {
          nome: formData.nome,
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
      // Navigate using access_token instead of ID for security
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Inscrição
          </DialogTitle>
          <DialogDescription>
            Preencha seus dados para realizar a inscrição no evento.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome completo</Label>
            <Input
              id="nome"
              placeholder="Seu nome"
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input
              id="whatsapp"
              placeholder="(00) 00000-0000"
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              maxLength={20}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="perfil">Perfil</Label>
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

          <div className="space-y-3">
            <Label>Tipo de Ingresso</Label>
            <RadioGroup
              value={formData.tipoIngresso}
              onValueChange={(value) => setFormData({ ...formData, tipoIngresso: value as TicketKey })}
              className="space-y-2"
            >
              {Object.entries(TICKET_TYPES).map(([key, ticket]) => (
                <div 
                  key={key}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    formData.tipoIngresso === key 
                      ? "border-primary bg-primary/5" 
                      : "border-border"
                  }`}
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
                  <span className="font-bold text-primary">
                    R$ {ticket.price}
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
            className="w-full" 
            size="lg" 
            disabled={loading || !turnstile.isVerified}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              `Continuar para pagamento - R$ ${TICKET_TYPES[formData.tipoIngresso as keyof typeof TICKET_TYPES].price}`
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
