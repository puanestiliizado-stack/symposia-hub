import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Users, Shield } from "lucide-react";

const SUPPORT_PHONE = "5586999077363";

interface GroupInscricaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GroupInscricaoModal({ open, onOpenChange }: GroupInscricaoModalProps) {
  const [form, setForm] = useState({
    nome: "",
    whatsapp: "",
    email: "",
    instituicao: "",
    quantidade: "",
    observacoes: "",
  });

  const formatWhatsApp = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      "Olá! Tenho interesse em realizar uma inscrição em grupo para o II Simpósio Piauiense de TEA & TDAH.",
      "",
      `*Responsável:* ${form.nome}`,
      `*WhatsApp:* ${form.whatsapp}`,
      `*E-mail:* ${form.email}`,
      form.instituicao ? `*Instituição/Empresa:* ${form.instituicao}` : "",
      `*Quantidade de participantes:* ${form.quantidade}`,
      form.observacoes ? `*Observações:* ${form.observacoes}` : "",
      "",
      "Gostaria de receber informações sobre condições especiais para grupos.",
    ].filter(Boolean).join("\n");

    return `https://wa.me/${SUPPORT_PHONE}?text=${encodeURIComponent(lines)}`;
  };

  const isValid = form.nome.trim() && form.whatsapp.trim() && form.email.trim() && form.quantidade.trim();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-0 shadow-2xl">
        <div className="px-6 pt-6 pb-4">
          <DialogHeader className="space-y-1 text-center">
            <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-2">
              <Users className="w-6 h-6 text-primary" />
              Inscrição em Grupo
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Preencha os dados do responsável e envie sua solicitação via WhatsApp
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-muted-foreground/70">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Atendimento personalizado
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3.5 px-6 pb-6">
          {/* Info card */}
          <div className="bg-primary/5 border border-primary/10 rounded-xl p-3 text-center">
            <p className="text-xs text-muted-foreground">
              Cupons válidos somente para grupos. Entre em contato com o suporte.
            </p>
          </div>

          <div className="space-y-1">
            <Label htmlFor="grp-nome" className="text-sm font-medium">
              Nome do responsável <span className="text-destructive">*</span>
            </Label>
            <Input
              id="grp-nome"
              placeholder="Nome completo"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              maxLength={100}
              className="h-12 rounded-xl text-base"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="grp-whatsapp" className="text-sm font-medium">
              WhatsApp <span className="text-destructive">*</span>
            </Label>
            <Input
              id="grp-whatsapp"
              placeholder="(00) 00000-0000"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: formatWhatsApp(e.target.value) })}
              maxLength={16}
              className="h-12 rounded-xl text-base"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="grp-email" className="text-sm font-medium">
              E-mail <span className="text-destructive">*</span>
            </Label>
            <Input
              id="grp-email"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              maxLength={255}
              className="h-12 rounded-xl text-base"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="grp-instituicao" className="text-sm font-medium">
              Instituição / Empresa
            </Label>
            <Input
              id="grp-instituicao"
              placeholder="Nome da instituição (opcional)"
              value={form.instituicao}
              onChange={(e) => setForm({ ...form, instituicao: e.target.value })}
              maxLength={100}
              className="h-12 rounded-xl text-base"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="grp-quantidade" className="text-sm font-medium">
              Quantidade de participantes <span className="text-destructive">*</span>
            </Label>
            <Input
              id="grp-quantidade"
              type="number"
              min={2}
              placeholder="Ex: 5"
              value={form.quantidade}
              onChange={(e) => setForm({ ...form, quantidade: e.target.value })}
              className="h-12 rounded-xl text-base"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="grp-obs" className="text-sm font-medium">
              Observações
            </Label>
            <Textarea
              id="grp-obs"
              placeholder="Alguma informação adicional? (opcional)"
              value={form.observacoes}
              onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
              maxLength={500}
              className="rounded-xl text-base min-h-[80px]"
            />
          </div>

          <a
            href={isValid ? buildWhatsAppUrl() : undefined}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { if (!isValid) e.preventDefault(); }}
            className={`w-full h-14 text-base font-bold rounded-2xl transition-all duration-300 group mt-1 inline-flex items-center justify-center gap-2 ${
              isValid
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-xl cursor-pointer"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }`}
          >
            <MessageCircle className="w-5 h-5" />
            Solicitar inscrição em grupo
          </a>

          <p className="text-center text-[11px] text-muted-foreground/60 leading-relaxed">
            Ao clicar, você será redirecionado para o WhatsApp do suporte com seus dados preenchidos.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
