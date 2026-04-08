import { useState, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageCircle, Users, Shield, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const SUPPORT_PHONE = "5586999077363";
const MIN_GROUP = 5;

const PRICE = { estudante: 199.99, geral: 299.99 } as const;

function getDiscount(qty: number) {
  if (qty >= 15) return 20;
  if (qty >= 10) return 15;
  if (qty >= 5) return 10;
  return 0;
}

interface Participant {
  nome: string;
  email: string;
  whatsapp: string;
  cidade: string;
  categoria: "estudante" | "geral";
  instituicao: string;
  nomeCracha: string;
  nomeCertificado: string;
  observacoes: string;
}

const emptyParticipant = (): Participant => ({
  nome: "",
  email: "",
  whatsapp: "",
  cidade: "",
  categoria: "geral",
  instituicao: "",
  nomeCracha: "",
  nomeCertificado: "",
  observacoes: "",
});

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
    cidade: "",
    observacoes: "",
  });
  const [quantidade, setQuantidade] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const qty = parseInt(quantidade) || 0;
  const isMinGroup = qty >= MIN_GROUP;

  // Sync participant count
  const syncParticipants = (newQty: number) => {
    setQuantidade(String(newQty));
    if (newQty < MIN_GROUP) {
      setParticipants([]);
      return;
    }
    setParticipants((prev) => {
      if (newQty > prev.length) {
        return [...prev, ...Array.from({ length: newQty - prev.length }, emptyParticipant)];
      }
      return prev.slice(0, newQty);
    });
  };

  const updateParticipant = (idx: number, field: keyof Participant, value: string) => {
    setParticipants((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  // Summary calculations
  const summary = useMemo(() => {
    const estudantes = participants.filter((p) => p.categoria === "estudante").length;
    const gerais = participants.filter((p) => p.categoria === "geral").length;
    const subtotal = estudantes * PRICE.estudante + gerais * PRICE.geral;
    const discount = getDiscount(participants.length);
    const discountValue = subtotal * (discount / 100);
    const total = subtotal - discountValue;
    return { estudantes, gerais, subtotal, discount, discountValue, total };
  }, [participants]);

  // Validation
  const isResponsavelValid =
    form.nome.trim() && form.whatsapp.trim() && form.email.trim() && form.cidade.trim();

  const areParticipantsValid =
    isMinGroup &&
    participants.every(
      (p) => p.nome.trim() && p.email.trim() && p.whatsapp.trim() && p.cidade.trim()
    );

  const isValid = isResponsavelValid && areParticipantsValid;

  const buildWhatsAppUrl = () => {
    const participantList = participants
      .map(
        (p, i) =>
          `${i + 1}. ${p.nome} | ${p.email} | ${p.whatsapp} | ${p.cidade} | ${p.categoria === "estudante" ? "Estudante" : "Geral"} | ${p.instituicao || "—"} | Crachá: ${p.nomeCracha || p.nome} | Certificado: ${p.nomeCertificado || p.nome}${p.observacoes ? ` | Obs: ${p.observacoes}` : ""}`
      )
      .join("\n");

    const lines = [
      "Olá! Tenho interesse em realizar uma inscrição em grupo para o II Simpósio Piauiense de TEA & TDAH.",
      "",
      `*Responsável:* ${form.nome}`,
      `*WhatsApp:* ${form.whatsapp}`,
      `*E-mail:* ${form.email}`,
      form.instituicao ? `*Instituição/Empresa:* ${form.instituicao}` : "",
      `*Cidade:* ${form.cidade}`,
      `*Quantidade de participantes:* ${participants.length}`,
      `*Desconto aplicável:* ${summary.discount}% OFF`,
      form.observacoes ? `*Observações:* ${form.observacoes}` : "",
      "",
      "*Participantes:*",
      participantList,
      "",
      "Gostaria de receber a orientação para finalizar a inscrição em grupo.",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${SUPPORT_PHONE}?text=${encodeURIComponent(lines)}`;
  };

  const handleSubmit = () => {
    if (!isResponsavelValid) {
      toast.error("Preencha todos os campos obrigatórios do responsável.");
      return;
    }
    if (!isMinGroup) {
      toast.error("O mínimo para inscrição em grupo é 5 participantes.");
      return;
    }
    if (!areParticipantsValid) {
      toast.error("Preencha os campos obrigatórios de todos os participantes.");
      return;
    }
    const url = buildWhatsAppUrl();
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-0 shadow-2xl">
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <DialogHeader className="space-y-1 text-center">
            <DialogTitle className="font-display text-xl sm:text-2xl font-bold text-foreground flex items-center justify-center gap-2">
              <Users className="w-6 h-6 text-emerald-600" />
              Inscrição em Grupo
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Preencha os dados do responsável e de cada participante
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-muted-foreground/70">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Atendimento personalizado
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-6 pb-6">
          {/* Discount tiers */}
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
            <p className="font-semibold text-sm text-emerald-800 dark:text-emerald-300 mb-2">
              Condições para grupos:
            </p>
            <ul className="text-xs text-emerald-700 dark:text-emerald-400 space-y-1">
              <li>• 5 a 9 participantes: <strong>10% OFF</strong></li>
              <li>• 10 a 14 participantes: <strong>15% OFF</strong></li>
              <li>• 15 ou mais participantes: <strong>20% OFF</strong></li>
            </ul>
          </div>

          {/* Info */}
          <div className="bg-primary/5 border border-primary/10 rounded-xl p-3 text-center">
            <p className="text-xs text-muted-foreground">
              Os dados de todos os participantes são obrigatórios para validação da inscrição em grupo e emissão correta de certificado e crachá.
            </p>
          </div>

          {/* ── Responsável ── */}
          <h3 className="font-display text-sm font-bold text-foreground border-b pb-2">Dados do Responsável</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Nome completo <span className="text-destructive">*</span></Label>
              <Input placeholder="Nome completo" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} maxLength={100} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium">WhatsApp <span className="text-destructive">*</span></Label>
              <Input placeholder="(00) 00000-0000" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: formatPhone(e.target.value) })} maxLength={16} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium">E-mail <span className="text-destructive">*</span></Label>
              <Input type="email" placeholder="seu@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium">Cidade <span className="text-destructive">*</span></Label>
              <Input placeholder="Sua cidade" value={form.cidade} onChange={(e) => setForm({ ...form, cidade: e.target.value })} maxLength={100} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium">Instituição / Empresa</Label>
              <Input placeholder="(opcional)" value={form.instituicao} onChange={(e) => setForm({ ...form, instituicao: e.target.value })} maxLength={100} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium">Observações</Label>
              <Input placeholder="(opcional)" value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} maxLength={300} className="h-11 rounded-xl" />
            </div>
          </div>

          {/* ── Quantidade ── */}
          <div className="space-y-1">
            <Label className="text-sm font-medium">Quantidade de participantes <span className="text-destructive">*</span></Label>
            <Input
              type="number"
              min={1}
              placeholder="Ex: 5"
              value={quantidade}
              onChange={(e) => syncParticipants(parseInt(e.target.value) || 0)}
              className="h-11 rounded-xl max-w-[160px]"
            />
            {qty > 0 && qty < MIN_GROUP && (
              <p className="text-xs text-amber-600 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3" />
                Condição de grupo válida a partir de {MIN_GROUP} participantes.
              </p>
            )}
          </div>

          {/* ── Participantes ── */}
          {isMinGroup && participants.length > 0 && (
            <>
              <h3 className="font-display text-sm font-bold text-foreground border-b pb-2">
                Participantes ({participants.length})
              </h3>

              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {participants.map((p, idx) => {
                  const isExpanded = expandedIdx === idx;
                  const hasRequired = p.nome.trim() && p.email.trim() && p.whatsapp.trim() && p.cidade.trim();
                  return (
                    <div
                      key={idx}
                      className={`border rounded-xl transition-all ${hasRequired ? "border-emerald-300 dark:border-emerald-700" : "border-border"}`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-left"
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                          {p.nome || `Participante ${idx + 1}`}
                          {!hasRequired && <span className="text-destructive text-[10px]">incompleto</span>}
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Nome completo <span className="text-destructive">*</span></Label>
                            <Input placeholder="Nome completo" value={p.nome} onChange={(e) => updateParticipant(idx, "nome", e.target.value)} maxLength={100} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">E-mail <span className="text-destructive">*</span></Label>
                            <Input type="email" placeholder="email@exemplo.com" value={p.email} onChange={(e) => updateParticipant(idx, "email", e.target.value)} maxLength={255} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">WhatsApp <span className="text-destructive">*</span></Label>
                            <Input placeholder="(00) 00000-0000" value={p.whatsapp} onChange={(e) => updateParticipant(idx, "whatsapp", formatPhone(e.target.value))} maxLength={16} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Cidade <span className="text-destructive">*</span></Label>
                            <Input placeholder="Cidade" value={p.cidade} onChange={(e) => updateParticipant(idx, "cidade", e.target.value)} maxLength={100} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Categoria <span className="text-destructive">*</span></Label>
                            <Select value={p.categoria} onValueChange={(v) => updateParticipant(idx, "categoria", v)}>
                              <SelectTrigger className="h-10 rounded-lg text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent position="popper" className="z-[9999]">
                                <SelectItem value="estudante">Estudante — R$ 199,99</SelectItem>
                                <SelectItem value="geral">Geral — R$ 299,99</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Instituição / Curso / Profissão</Label>
                            <Input placeholder="(opcional)" value={p.instituicao} onChange={(e) => updateParticipant(idx, "instituicao", e.target.value)} maxLength={100} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Nome no crachá</Label>
                            <Input placeholder={p.nome || "Igual ao nome completo"} value={p.nomeCracha} onChange={(e) => updateParticipant(idx, "nomeCracha", e.target.value)} maxLength={20} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Nome no certificado</Label>
                            <Input placeholder={p.nome || "Igual ao nome completo"} value={p.nomeCertificado} onChange={(e) => updateParticipant(idx, "nomeCertificado", e.target.value)} maxLength={100} className="h-10 rounded-lg text-sm" />
                          </div>
                          <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs">Observações</Label>
                            <Textarea placeholder="(opcional)" value={p.observacoes} onChange={(e) => updateParticipant(idx, "observacoes", e.target.value)} maxLength={300} className="rounded-lg text-sm min-h-[60px]" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── Resumo ── */}
          {isMinGroup && participants.length > 0 && (
            <div className="bg-muted/50 border rounded-xl p-4 space-y-2 text-sm">
              <h4 className="font-bold text-foreground">Resumo do Grupo</h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground">
                <span>Total de participantes:</span>
                <span className="text-right font-medium text-foreground">{participants.length}</span>
                <span>Estudantes:</span>
                <span className="text-right">{summary.estudantes}</span>
                <span>Gerais:</span>
                <span className="text-right">{summary.gerais}</span>
                <span>Subtotal:</span>
                <span className="text-right">R$ {summary.subtotal.toFixed(2).replace(".", ",")}</span>
                <span>Desconto ({summary.discount}%):</span>
                <span className="text-right text-emerald-600 font-medium">
                  - R$ {summary.discountValue.toFixed(2).replace(".", ",")}
                </span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-foreground">
                <span>Total estimado:</span>
                <span className="text-emerald-600 text-lg">R$ {summary.total.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
          )}

          {/* ── Submit ── */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isValid}
            className={`w-full h-14 text-base font-bold rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 mt-1 ${
              isValid
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg hover:shadow-xl cursor-pointer"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }`}
          >
            <MessageCircle className="w-5 h-5" />
            Solicitar inscrição em grupo
          </button>

          <p className="text-center text-[11px] text-muted-foreground/60 leading-relaxed">
            Ao clicar, você será redirecionado para o WhatsApp do suporte com os dados preenchidos.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
