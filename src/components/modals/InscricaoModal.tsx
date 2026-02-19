import { useState } from "react";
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
import { Loader2 } from "lucide-react";
import { Turnstile, useTurnstile } from "@/components/ui/turnstile";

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
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    whatsapp: "",
    cpf: "",
    nome_cracha: "",
    perfil: "",
    tipo_ingresso: preSelectedTicket,
  });
  const { toast } = useToast();
  const navigate = useNavigate();
  const {
    token: turnstileToken,
    isVerified: captchaVerified,
    handleVerify,
    handleError,
    handleExpire,
  } = useTurnstile();

  // Sync preSelectedTicket when it changes
  useState(() => {
    setFormData((prev) => ({ ...prev, tipo_ingresso: preSelectedTicket }));
  });

  const currentPrice =
    formData.tipo_ingresso === "vip"
      ? lotInfo.vipPrice
      : lotInfo.estudantePrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.nome ||
      !formData.email ||
      !formData.whatsapp ||
      !formData.perfil
    ) {
      toast({
        title: "Campos obrigatórios",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        "create-inscricao",
        {
          body: {
            nome: formData.nome,
            email: formData.email,
            whatsapp: formData.whatsapp,
            cpf: formData.cpf,
            nome_cracha: formData.nome_cracha || formData.nome,
            perfil: formData.perfil,
            tipo_ingresso: formData.tipo_ingresso,
            valor: currentPrice,
            turnstile_token: turnstileToken,
          },
        }
      );

      if (error) throw error;

      if (data?.error) {
        toast({
          title: "Erro",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Inscrição realizada!",
        description: "Redirecionando para o pagamento...",
      });

      onOpenChange(false);

      // Redirect to checkout using the access_token
      if (data?.access_token) {
        navigate(`/checkout/${data.access_token}`);
      }
    } catch (error) {
      console.error("Error creating inscription:", error);
      toast({
        title: "Erro",
        description:
          "Não foi possível completar sua inscrição. Tente novamente.",
        variant: "destructive",
      });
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
            Preencha seus dados para se inscrever no evento. Após a inscrição
            você será redirecionado para o pagamento.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="insc-nome">Nome completo *</Label>
            <Input
              id="insc-nome"
              placeholder="Seu nome completo"
              value={formData.nome}
              onChange={(e) =>
                setFormData({ ...formData, nome: e.target.value })
              }
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insc-email">E-mail *</Label>
            <Input
              id="insc-email"
              type="email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insc-whatsapp">WhatsApp *</Label>
            <Input
              id="insc-whatsapp"
              placeholder="(00) 00000-0000"
              value={formData.whatsapp}
              onChange={(e) =>
                setFormData({ ...formData, whatsapp: e.target.value })
              }
              maxLength={20}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insc-cpf">CPF</Label>
            <Input
              id="insc-cpf"
              placeholder="000.000.000-00"
              value={formData.cpf}
              onChange={(e) =>
                setFormData({ ...formData, cpf: e.target.value })
              }
              maxLength={14}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insc-cracha">Nome no crachá</Label>
            <Input
              id="insc-cracha"
              placeholder="Como deseja ser chamado"
              value={formData.nome_cracha}
              onChange={(e) =>
                setFormData({ ...formData, nome_cracha: e.target.value })
              }
              maxLength={50}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="insc-perfil">Perfil *</Label>
            <Select
              value={formData.perfil}
              onValueChange={(value) =>
                setFormData({ ...formData, perfil: value })
              }
            >
              <SelectTrigger id="insc-perfil">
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

          <div className="space-y-2">
            <Label htmlFor="insc-ingresso">Tipo de ingresso *</Label>
            <Select
              value={formData.tipo_ingresso}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  tipo_ingresso: value as keyof typeof TICKET_TYPES,
                })
              }
            >
              <SelectTrigger id="insc-ingresso">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TICKET_TYPES).map(([key, ticket]) => (
                  <SelectItem key={key} value={key}>
                    {ticket.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="p-3 bg-muted rounded-lg text-sm">
            <div className="flex justify-between">
              <span>Lote {lotInfo.lot}</span>
              <span className="font-bold text-primary">
                R$ {currentPrice.toFixed(2).replace(".", ",")}
              </span>
            </div>
          </div>

          <Turnstile
            onVerify={handleVerify}
            onError={handleError}
            onExpire={handleExpire}
            size="normal"
            className="flex justify-center"
          />

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !captchaVerified}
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
