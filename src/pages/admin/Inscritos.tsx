import { useEffect, useState, useMemo } from "react";
import { EDITION_II_ID } from "@/config/editions";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Download, RefreshCw, ImageIcon, Mail, Users, DollarSign, Filter, CalendarDays, BarChart3, CheckCircle, XCircle, Undo2, AlertTriangle, Copy, Trash2, Pencil, Save, X, MessageCircle } from "lucide-react";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const formatPhone = (phone: string) => {
  let clean = (phone || "").replace(/\D/g, "");
  if (!clean) return "";
  if (!clean.startsWith("55")) clean = `55${clean}`;
  return clean;
};

const getWhatsAppLink = (phone: string, name?: string) => {
  const formattedPhone = formatPhone(phone);
  if (!formattedPhone) return "";
  const firstName = name?.trim()?.split(" ")[0] || "";
  const message = firstName
    ? `Olá, ${firstName}, tudo bem? 😊 Aqui é do suporte do Simpósio TEA & TDAH. Percebemos que sua inscrição ficou pendente e entramos em contato para entender se aconteceu alguma dificuldade no processo. Foi algum problema com pagamento, dúvida sobre o evento, falta de tempo para concluir ou outro motivo? Dependendo do caso, posso te ajudar por aqui. 💙`
    : `Olá, tudo bem? 😊 Aqui é do suporte do Simpósio TEA & TDAH. Percebemos que sua inscrição ficou pendente e entramos em contato para entender se aconteceu alguma dificuldade no processo. Foi algum problema com pagamento, dúvida sobre o evento, falta de tempo para concluir ou outro motivo? Dependendo do caso, posso te ajudar por aqui. 💙`;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
};

type Inscrito = Tables<"inscritos">;

const STATUS_OPTIONS = [
  { value: "todos", label: "Todos os status" },
  { value: "aprovado", label: "Aprovado" },
  { value: "pendente", label: "Pendente" },
  { value: "cancelado", label: "Cancelado" },
];

const PERFIL_OPTIONS = [
  { value: "todos", label: "Todos os perfis" },
  { value: "pai_cuidador", label: "Pai/Cuidador" },
  { value: "profissional_saude", label: "Prof. Saúde" },
  { value: "educador", label: "Educador" },
  { value: "estudante", label: "Estudante" },
];

const INGRESSO_OPTIONS = [
  { value: "todos", label: "Todos os ingressos" },
  { value: "estudante", label: "Estudante" },
  { value: "vip", label: "Geral" },
];

const PERIOD_OPTIONS = [
  { value: "todos", label: "Todo período" },
  { value: "hoje", label: "Hoje" },
  { value: "7dias", label: "Últimos 7 dias" },
  { value: "30dias", label: "Últimos 30 dias" },
];

export default function Inscritos() {
  const [allInscritos, setAllInscritos] = useState<Inscrito[]>([]);
  const [loading, setLoading] = useState(true);
  const [carteirinhaModal, setCarteirinhaModal] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  // Refund confirmation
  const [refundTarget, setRefundTarget] = useState<Inscrito | null>(null);

  // Confirm payment confirmation
  const [confirmPaymentTarget, setConfirmPaymentTarget] = useState<Inscrito | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Inscrito | null>(null);

  // Reactivate
  const [reactivateTarget, setReactivateTarget] = useState<Inscrito | null>(null);

  // Edit valor
  const [editingValorId, setEditingValorId] = useState<string | null>(null);
  const [editValorValue, setEditValorValue] = useState("");

  // Duplicate detection
  const [showDuplicates, setShowDuplicates] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState("todos");
  const [perfilFilter, setPerfilFilter] = useState("todos");
  const [ingressoFilter, setIngressoFilter] = useState("todos");
  const [periodFilter, setPeriodFilter] = useState("todos");

  const sendEmails = async (options?: { only_approved?: boolean; force_resend?: boolean }) => {
    setResending(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }
      const response = await supabase.functions.invoke("resend-emails-batch", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: options || {},
      });
      if (response.error) {
        toast.error("Erro ao enviar e-mails");
        return;
      }
      const result = response.data;
      if (result.sent === 0 && result.failed === 0) {
        toast.info("Nenhum e-mail pendente para envio");
      } else {
        toast.success(`${result.sent} e-mail(s) enviado(s)${result.failed > 0 ? `, ${result.failed} falha(s)` : ""}`);
      }
    } catch (error) {
      console.error("Resend error:", error);
      toast.error("Erro ao enviar e-mails");
    } finally {
      setResending(false);
    }
  };

  const fetchInscritos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("inscritos")
        .select("*").eq("edition_id", EDITION_II_ID)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAllInscritos(data || []);
    } catch (error) {
      console.error("Error fetching inscritos:", error);
      toast.error("Erro ao carregar inscritos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInscritos();
    const channel = supabase
      .channel("inscritos-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "inscritos" }, () => fetchInscritos())
      .on("postgres_changes", { event: "*", schema: "public", table: "pagamentos" }, () => fetchInscritos())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Duplicate detection
  const duplicates = useMemo(() => {
    const emailMap = new Map<string, Inscrito[]>();
    allInscritos.forEach((i) => {
      const key = i.email.toLowerCase();
      if (!emailMap.has(key)) emailMap.set(key, []);
      emailMap.get(key)!.push(i);
    });
    const result: { email: string; items: Inscrito[] }[] = [];
    emailMap.forEach((items, email) => {
      if (items.length > 1) {
        result.push({ email, items });
      }
    });
    return result.sort((a, b) => b.items.length - a.items.length);
  }, [allInscritos]);

  // Filtered data
  const inscritos = useMemo(() => {
    let filtered = allInscritos;
    if (statusFilter !== "todos") {
      filtered = filtered.filter((i) => i.status_pagamento === statusFilter);
    }
    if (perfilFilter !== "todos") {
      filtered = filtered.filter((i) => i.perfil === perfilFilter);
    }
    if (ingressoFilter !== "todos") {
      filtered = filtered.filter((i) => i.tipo_ingresso === ingressoFilter);
    }
    if (periodFilter !== "todos") {
      const now = new Date();
      let cutoff: Date;
      if (periodFilter === "hoje") {
        cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (periodFilter === "7dias") {
        cutoff = new Date(now.getTime() - 7 * 86400000);
      } else {
        cutoff = new Date(now.getTime() - 30 * 86400000);
      }
      filtered = filtered.filter((i) => new Date(i.created_at) >= cutoff);
    }
    return filtered;
  }, [allInscritos, statusFilter, perfilFilter, ingressoFilter, periodFilter]);

  // Report stats - based on ALL inscritos (unfiltered)
  const globalStats = useMemo(() => {
    const total = allInscritos.length;
    const aprovados = allInscritos.filter((i) => i.status_pagamento === "aprovado").length;
    const pendentes = allInscritos.filter((i) => i.status_pagamento === "pendente").length;
    const cancelados = allInscritos.filter((i) => i.status_pagamento === "cancelado").length;
    const receita = allInscritos
      .filter((i) => i.status_pagamento === "aprovado")
      .reduce((sum, i) => sum + Number(i.valor), 0);
    const emailsEnviados = allInscritos.filter((i) => i.email_enviado).length;
    const perPerfil = Object.entries(PERFIL_LABELS).map(([key, label]) => ({
      key,
      label,
      count: allInscritos.filter((i) => i.perfil === key).length,
    }));
    const perIngresso = Object.entries(TICKET_TYPES).map(([key, val]) => ({
      key,
      label: val.name,
      count: allInscritos.filter((i) => i.tipo_ingresso === key).length,
    }));
    return { total, aprovados, pendentes, cancelados, receita, emailsEnviados, perPerfil, perIngresso };
  }, [allInscritos]);

  const activeFilters = [statusFilter !== "todos", perfilFilter !== "todos", ingressoFilter !== "todos", periodFilter !== "todos"].filter(Boolean).length;

  const clearFilters = () => {
    setStatusFilter("todos");
    setPerfilFilter("todos");
    setIngressoFilter("todos");
    setPeriodFilter("todos");
  };

  // Confirm payment action (manual admin) — uses secure RPC
  const handleConfirmPayment = async (item: Inscrito) => {
    setActionId(item.id);
    try {
      const { data, error } = await supabase.rpc("confirmar_pagamento_inscrito", {
        p_inscrito_id: item.id,
      });

      if (error) {
        console.error("[confirmar_pagamento_inscrito] erro Supabase:", {
          code: (error as any).code,
          message: error.message,
          details: (error as any).details,
          hint: (error as any).hint,
        });
        throw error;
      }

      // Optimistic UI update
      setAllInscritos((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? ({
                ...i,
                status_pagamento: "aprovado",
                aprovado_manual: true,
                data_confirmacao_pagamento: new Date().toISOString(),
              } as any)
            : i
        )
      );

      // Send confirmation email (best-effort, não bloqueia)
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        supabase.functions
          .invoke("admin-send-confirmation", {
            headers: { Authorization: `Bearer ${session.access_token}` },
            body: {
              inscrito_id: item.id,
              to: item.email,
              nome: item.nome,
              tipo: "pagamento_aprovado",
              tipo_ingresso: (item as any).tipo_ingresso,
              valor: (item as any).valor,
            },
          })
          .catch((e) => console.error("Email send failed:", e));
      }

      toast.success("Pagamento confirmado com sucesso.");
      setConfirmPaymentTarget(null);

      // Re-fetch para garantir consistência com o banco
      fetchInscritos();
    } catch (err: any) {
      console.error("Erro ao confirmar pagamento:", err);
      toast.error(
        "Não foi possível confirmar o pagamento. Verifique permissões do administrador ou configuração do Supabase."
      );
    } finally {
      setActionId(null);
    }
  };

  // Cancel action
  const handleCancel = async (item: Inscrito) => {
    setActionId(item.id);
    try {
      const { error: insError } = await supabase
        .from("inscritos")
        .update({ status_pagamento: "cancelado" } as any)
        .eq("id", item.id);
      if (insError) throw insError;
      toast.success(`Inscrição de ${item.nome} cancelada.`);
    } catch (err) {
      console.error("Erro ao cancelar:", err);
      toast.error("Erro ao cancelar inscrição");
    } finally {
      setActionId(null);
    }
  };

  // Refund action (for approved items)
  const handleRefund = async () => {
    if (!refundTarget) return;
    setActionId(refundTarget.id);
    try {
      // Update inscrito status to cancelado
      const { error: insError } = await supabase
        .from("inscritos")
        .update({ status_pagamento: "cancelado" } as any)
        .eq("id", refundTarget.id);
      if (insError) throw insError;

      // Update pagamentos to cancelado
      await supabase
        .from("pagamentos")
        .update({ status: "cancelado" } as any)
        .eq("inscrito_id", refundTarget.id)
        .eq("status", "aprovado");

      // Revert lead status
      await supabase
        .from("leads")
        .update({ status: "lead" } as any)
        .eq("inscrito_id", refundTarget.id);

      // Send cancellation email
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await supabase.functions.invoke("send-cancellation-email", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: { inscrito_id: refundTarget.id },
        });
      }

      toast.success(`Estorno de ${refundTarget.nome} processado com sucesso!`);
      setRefundTarget(null);
    } catch (err) {
      console.error("Erro ao estornar:", err);
      toast.error("Erro ao processar estorno");
    } finally {
      setActionId(null);
    }
  };

  // Delete inscrito (admin only)
  const handleDelete = async (item: Inscrito) => {
    setActionId(item.id);
    try {
      await supabase.from("pagamentos").delete().eq("inscrito_id", item.id);
      await supabase.from("leads").delete().eq("inscrito_id", item.id);
      const { error } = await supabase.from("inscritos").delete().eq("id", item.id);
      if (error) throw error;
      toast.success(`Registro de ${item.nome} excluído permanentemente.`);
      setDeleteTarget(null);
    } catch (err) {
      console.error("Erro ao excluir:", err);
      toast.error("Erro ao excluir registro");
    } finally {
      setActionId(null);
    }
  };

  // Reactivate action (for cancelled items)
  const handleReactivate = async (item: Inscrito, newStatus: "pendente" | "aprovado") => {
    setActionId(item.id);
    try {
      const { error: insError } = await supabase
        .from("inscritos")
        .update({ status_pagamento: newStatus } as any)
        .eq("id", item.id);
      if (insError) throw insError;

      if (newStatus === "aprovado") {
        // Update lead to convertido and send confirmation email
        await supabase
          .from("leads")
          .update({ status: "convertido" } as any)
          .eq("inscrito_id", item.id);

        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          await supabase.functions.invoke("admin-send-confirmation", {
            headers: { Authorization: `Bearer ${session.access_token}` },
            body: {
              inscrito_id: item.id,
              to: item.email,
              nome: item.nome,
              tipo: "pagamento_aprovado",
              tipo_ingresso: (item as any).tipo_ingresso,
              valor: (item as any).valor,
            },
          });
        }
      }

      toast.success(`Inscrição de ${item.nome} reativada como ${newStatus}!`);
      setReactivateTarget(null);
    } catch (err) {
      console.error("Erro ao reativar:", err);
      toast.error("Erro ao reativar inscrição");
    } finally {
      setActionId(null);
    }
  };

  // Update valor (admin only)
  const handleSaveValor = async (item: Inscrito) => {
    const newValor = parseFloat(editValorValue.replace(",", "."));
    if (isNaN(newValor) || newValor < 0) {
      toast.error("Valor inválido");
      return;
    }
    setActionId(item.id);
    try {
      const { error } = await supabase
        .from("inscritos")
        .update({ valor: newValor } as any)
        .eq("id", item.id);
      if (error) throw error;
      toast.success(`Valor de ${item.nome} atualizado para R$ ${newValor.toFixed(2).replace(".", ",")}`);
      setEditingValorId(null);
    } catch (err) {
      console.error("Erro ao atualizar valor:", err);
      toast.error("Erro ao atualizar valor");
    } finally {
      setActionId(null);
    }
  };

  const exportCSV = () => {
    if (inscritos.length === 0) {
      toast.error("Nenhum inscrito para exportar");
      return;
    }
    const headers = ["Nome", "Email", "WhatsApp", "CPF", "Perfil", "Ingresso", "Valor", "Status", "E-mail Enviado", "Data"];
    const rows = inscritos.map((i) => [
      `"${i.nome}"`,
      i.email,
      i.whatsapp,
      i.cpf ? `"${i.cpf}"` : "",
      PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS],
      TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name,
      i.valor,
      i.status_pagamento,
      i.email_enviado ? "Sim" : "Não",
      new Date(i.created_at).toLocaleDateString("pt-BR"),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inscritos_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado com sucesso!");
  };

  // Check refund eligibility (7 days)
  const isRefundEligible = (item: Inscrito) => {
    const createdAt = new Date(item.created_at);
    const now = new Date();
    const diffDays = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  };

  const columns = [
    {
      key: "nome",
      header: "Nome",
      searchable: true,
      render: (item: Inscrito) => (
        <div>
          <span className="font-medium">{item.nome}</span>
          {/* Duplicate indicator */}
          {allInscritos.filter((i) => i.email.toLowerCase() === item.email.toLowerCase()).length > 1 && (
            <Badge variant="outline" className="ml-2 text-[10px] bg-orange-500/10 text-orange-600 border-orange-500/20">
              <Copy className="w-3 h-3 mr-0.5" />
              Dup
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "cpf",
      header: "CPF",
      searchable: true,
      render: (item: Inscrito) => {
        const cpf = item.cpf;
        if (!cpf) return "—";
        const digits = cpf.replace(/\D/g, "");
        if (digits.length === 11) return `***.***.*${digits.slice(7, 9)}-${digits.slice(9)}`;
        return "***";
      },
    },
    {
      key: "email",
      header: "Email",
      searchable: true,
      render: (item: Inscrito) => item.email,
    },
    {
      key: "whatsapp",
      header: "WhatsApp",
      searchable: true,
      render: (item: Inscrito) => {
        const waLink = getWhatsAppLink(item.whatsapp, item.nome);
        const isValid = !!waLink;
        return (
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{item.whatsapp}</span>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  {isValid ? (
                    <a href={waLink} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-green-600 hover:text-green-700 hover:bg-green-50">
                        <MessageCircle className="w-3.5 h-3.5" />
                      </Button>
                    </a>
                  ) : (
                    <Button variant="ghost" size="sm" className="h-7 px-2" disabled>
                      <MessageCircle className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </TooltipTrigger>
                <TooltipContent>
                  <p>{isValid ? "Chamar no WhatsApp" : "Telefone inválido"}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
    {
      key: "perfil",
      header: "Perfil",
      render: (item: Inscrito) => (
        <Badge variant="outline" className="text-xs">
          {PERFIL_LABELS[item.perfil as keyof typeof PERFIL_LABELS] || item.perfil}
        </Badge>
      ),
    },
    {
      key: "tipo_ingresso",
      header: "Ingresso",
      render: (item: Inscrito) => (
        <Badge variant="outline">
          {TICKET_TYPES[item.tipo_ingresso as keyof typeof TICKET_TYPES]?.name || item.tipo_ingresso}
        </Badge>
      ),
    },
    {
      key: "valor",
      header: "Valor",
      render: (item: Inscrito) => {
        if (editingValorId === item.id) {
          return (
            <div className="flex items-center gap-1">
              <Input
                value={editValorValue}
                onChange={(e) => setEditValorValue(e.target.value)}
                className="w-24 h-7 text-sm"
                placeholder="0,00"
              />
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleSaveValor(item)} disabled={actionId === item.id}>
                <Save className="w-3.5 h-3.5 text-green-600" />
              </Button>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditingValorId(null)}>
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          );
        }
        return (
          <div className="flex items-center gap-1">
            <span className="font-medium">R$ {Number(item.valor).toFixed(2).replace(".", ",")}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 opacity-50 hover:opacity-100"
              onClick={() => {
                setEditingValorId(item.id);
                setEditValorValue(Number(item.valor).toFixed(2).replace(".", ","));
              }}
            >
              <Pencil className="w-3 h-3" />
            </Button>
          </div>
        );
      },
    },
    {
      key: "status_pagamento",
      header: "Status",
      render: (item: Inscrito) => (
        <Badge
          variant={item.status_pagamento === "aprovado" ? "default" : "secondary"}
          className={
            item.status_pagamento === "aprovado"
              ? "bg-green-500/10 text-green-600 border-green-500/20"
              : item.status_pagamento === "pendente"
              ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
              : "bg-red-500/10 text-red-600 border-red-500/20"
          }
        >
          {item.status_pagamento}
        </Badge>
      ),
    },
    {
      key: "carteirinha_url",
      header: "Carteirinha",
      render: (item: Inscrito) => {
        const url = item.carteirinha_url;
        if (!url) return <span className="text-muted-foreground text-xs">—</span>;
        const path = url.includes("/") ? url.split("/carteirinhas/").pop() || url : url;
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              const { data } = await supabase.storage.from("carteirinhas").createSignedUrl(path, 3600);
              if (data?.signedUrl) setCarteirinhaModal(data.signedUrl);
              else toast.error("Erro ao carregar carteirinha");
            }}
            className="text-primary"
          >
            <ImageIcon className="w-4 h-4 mr-1" />
            Ver
          </Button>
        );
      },
    },
    {
      key: "created_at",
      header: "Data",
      render: (item: Inscrito) => new Date(item.created_at).toLocaleDateString("pt-BR"),
    },
    {
      key: "acoes",
      header: "Ações",
      render: (item: Inscrito) => {
        const isProcessing = actionId === item.id;

        const deleteBtn = (
          <Button
            variant="ghost"
            size="sm"
            disabled={isProcessing}
            onClick={() => setDeleteTarget(item)}
            className="text-red-600 hover:bg-red-500/10"
            title="Excluir permanentemente"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        );

        if (item.status_pagamento === "aprovado") {
          const eligible = isRefundEligible(item);
          return (
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={isProcessing}
                onClick={() => setRefundTarget(item)}
                className="text-orange-600 border-orange-500/30 hover:bg-orange-500/10"
                title={eligible ? "Elegível para estorno (dentro de 7 dias)" : "Fora do prazo de 7 dias — estorno excepcional"}
              >
                <Undo2 className="w-4 h-4 mr-1" />
                {isProcessing ? "Processando..." : "Estornar"}
                {!eligible && <AlertTriangle className="w-3 h-3 ml-1 text-orange-400" />}
              </Button>
              {deleteBtn}
            </div>
          );
        }

        if (item.status_pagamento === "pendente") {
          return (
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={isProcessing}
                onClick={() => setConfirmPaymentTarget(item)}
                className="text-green-600 border-green-500/30 hover:bg-green-500/10"
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                {isProcessing ? "..." : "Confirmar pagamento"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isProcessing}
                onClick={() => handleCancel(item)}
                className="text-red-600 border-red-500/30 hover:bg-red-500/10"
              >
                <XCircle className="w-4 h-4 mr-1" />
                Cancelar
              </Button>
              {deleteBtn}
            </div>
          );
        }

        return (
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={isProcessing}
              onClick={() => setReactivateTarget(item)}
              className="text-blue-600 border-blue-500/30 hover:bg-blue-500/10"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              {isProcessing ? "..." : "Reativar"}
            </Button>
            {deleteBtn}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Inscritos</h2>
          <p className="text-muted-foreground text-sm">
            {inscritos.length} de {allInscritos.length} inscrito{allInscritos.length !== 1 ? "s" : ""}
            {activeFilters > 0 && ` (${activeFilters} filtro${activeFilters > 1 ? "s" : ""} ativo${activeFilters > 1 ? "s" : ""})`}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {duplicates.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDuplicates(true)}
              className="text-orange-600 border-orange-500/30"
            >
              <Copy className="w-4 h-4 mr-2" />
              {duplicates.reduce((sum, d) => sum + d.items.length - 1, 0)} Duplicados
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => sendEmails({ only_approved: true, force_resend: true })} disabled={resending}>
            <Mail className="w-4 h-4 mr-2" />
            {resending ? "Enviando..." : "E-mail Aprovados"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => sendEmails()} disabled={resending}>
            <Mail className="w-4 h-4 mr-2" />
            {resending ? "Enviando..." : "Reenviar Pendentes"}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchInscritos}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button size="sm" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Report Cards - GLOBAL stats (unfiltered) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <Users className="w-5 h-5 text-primary mb-1" />
            <p className="text-2xl font-bold">{globalStats.total}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
            <p className="text-2xl font-bold text-green-600">{globalStats.aprovados}</p>
            <p className="text-xs text-muted-foreground">Aprovados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-5 h-5 rounded-full bg-yellow-500/20 flex items-center justify-center mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
            </div>
            <p className="text-2xl font-bold text-yellow-600">{globalStats.pendentes}</p>
            <p className="text-xs text-muted-foreground">Pendentes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
            </div>
            <p className="text-2xl font-bold text-red-600">{globalStats.cancelados}</p>
            <p className="text-xs text-muted-foreground">Cancelados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <DollarSign className="w-5 h-5 text-green-600 mb-1" />
            <p className="text-xl font-bold text-green-600">R$ {globalStats.receita.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
            <p className="text-xs text-muted-foreground">Receita Confirmada</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <Mail className="w-5 h-5 text-primary mb-1" />
            <p className="text-2xl font-bold">{globalStats.emailsEnviados}</p>
            <p className="text-xs text-muted-foreground">E-mails enviados</p>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Por Perfil</h3>
            </div>
            <div className="space-y-2">
              {globalStats.perPerfil.map(({ key, label, count }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: globalStats.total > 0 ? `${(count / globalStats.total) * 100}%` : "0%" }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">Por Ingresso</h3>
            </div>
            <div className="space-y-2">
              {globalStats.perIngresso.map(({ key, label, count }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: globalStats.total > 0 ? `${(count / globalStats.total) * 100}%` : "0%" }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground shrink-0">
              <Filter className="w-4 h-4" />
              Filtros
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}
                </SelectContent>
              </Select>
              <Select value={perfilFilter} onValueChange={setPerfilFilter}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PERFIL_OPTIONS.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}
                </SelectContent>
              </Select>
              <Select value={ingressoFilter} onValueChange={setIngressoFilter}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INGRESSO_OPTIONS.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}
                </SelectContent>
              </Select>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="h-9 text-sm">
                  <CalendarDays className="w-3.5 h-3.5 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIOD_OPTIONS.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            {activeFilters > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="shrink-0 text-xs">
                Limpar filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <DataTable
        data={inscritos}
        columns={columns}
        loading={loading}
        searchPlaceholder="Buscar por nome, email ou WhatsApp..."
        emptyMessage="Nenhum inscrito encontrado"
        emptyDescription="Ajuste os filtros ou aguarde novas inscrições."
      />

      {/* Confirm Payment Modal */}
      <Dialog open={!!confirmPaymentTarget} onOpenChange={(open) => !open && setConfirmPaymentTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Confirmar pagamento
            </DialogTitle>
            <DialogDescription>
              Tem certeza que deseja confirmar o pagamento deste inscrito?
              {confirmPaymentTarget && (
                <span className="block mt-2 font-medium text-foreground">
                  {confirmPaymentTarget.nome} — R$ {Number(confirmPaymentTarget.valor).toFixed(2).replace(".", ",")}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmPaymentTarget(null)} disabled={!!actionId}>
              Cancelar
            </Button>
            <Button
              onClick={() => confirmPaymentTarget && handleConfirmPayment(confirmPaymentTarget)}
              disabled={!!actionId}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {actionId ? "Confirmando..." : "Sim, confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Refund Confirmation Modal */}
      <Dialog open={!!refundTarget} onOpenChange={() => setRefundTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Undo2 className="w-5 h-5 text-orange-600" />
              Confirmar Estorno
            </DialogTitle>
            <DialogDescription>
              Esta ação irá cancelar o pagamento e a inscrição, remover da contagem de aprovados e enviar um e-mail de cancelamento.
            </DialogDescription>
          </DialogHeader>
          {refundTarget && (
            <div className="space-y-3">
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nome</span>
                  <span className="font-medium">{refundTarget.nome}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span>{refundTarget.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valor</span>
                  <span className="font-medium">R$ {Number(refundTarget.valor).toFixed(2).replace(".", ",")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Data da compra</span>
                  <span>{new Date(refundTarget.created_at).toLocaleDateString("pt-BR")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prazo de 7 dias</span>
                  {isRefundEligible(refundTarget) ? (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/20" variant="outline">
                      Elegível
                    </Badge>
                  ) : (
                    <Badge className="bg-orange-500/10 text-orange-600 border-orange-500/20" variant="outline">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      Fora do prazo
                    </Badge>
                  )}
                </div>
              </div>
              {!isRefundEligible(refundTarget) && (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                  <p className="text-sm text-orange-700">
                    <AlertTriangle className="w-4 h-4 inline mr-1" />
                    Este estorno está fora do prazo de 7 dias. Confirme apenas se autorizado pela coordenação.
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleRefund}
              disabled={actionId === refundTarget?.id}
            >
              <Undo2 className="w-4 h-4 mr-2" />
              {actionId === refundTarget?.id ? "Processando..." : "Confirmar Estorno"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-destructive" />
              Excluir Registro
            </DialogTitle>
            <DialogDescription>
              Esta ação é permanente e não pode ser desfeita. O registro, pagamentos e leads associados serão excluídos.
            </DialogDescription>
          </DialogHeader>
          {deleteTarget && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Nome</span>
                <span className="font-medium">{deleteTarget.nome}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span>{deleteTarget.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant="outline">{deleteTarget.status_pagamento}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Valor</span>
                <span>R$ {Number(deleteTarget.valor).toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
              disabled={actionId === deleteTarget?.id}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {actionId === deleteTarget?.id ? "Excluindo..." : "Excluir Permanentemente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reactivate Confirmation Modal */}
      <Dialog open={!!reactivateTarget} onOpenChange={() => setReactivateTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-blue-600" />
              Reativar Inscrição
            </DialogTitle>
            <DialogDescription>
              Escolha o status para reativar a inscrição cancelada.
            </DialogDescription>
          </DialogHeader>
          {reactivateTarget && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nome</span>
                  <span className="font-medium">{reactivateTarget.nome}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span>{reactivateTarget.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valor</span>
                  <span>R$ {Number(reactivateTarget.valor).toFixed(2).replace(".", ",")}</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleReactivate(reactivateTarget, "pendente")}
                  disabled={actionId === reactivateTarget.id}
                  className="justify-start text-yellow-600 border-yellow-500/30 hover:bg-yellow-500/10"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Reativar como Pendente
                  <span className="ml-auto text-xs text-muted-foreground">precisa pagar novamente</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleReactivate(reactivateTarget, "aprovado")}
                  disabled={actionId === reactivateTarget.id}
                  className="justify-start text-green-600 border-green-500/30 hover:bg-green-500/10"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Reativar como Aprovado
                  <span className="ml-auto text-xs text-muted-foreground">sem novo pagamento</span>
                </Button>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReactivateTarget(null)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDuplicates} onOpenChange={setShowDuplicates}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Copy className="w-5 h-5 text-orange-600" />
              Registros Duplicados ({duplicates.reduce((sum, d) => sum + d.items.length - 1, 0)} extras)
            </DialogTitle>
            <DialogDescription>
              Duplicatas identificadas por e-mail + CPF + WhatsApp iguais. O registro aprovado é preservado. Apenas pendentes/cancelados podem ser removidos.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {duplicates.map(({ email, items }) => (
              <div key={email} className="border rounded-lg p-3">
                <p className="text-sm font-medium mb-2">{email} — {items.length} registros</p>
                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-muted/50 rounded p-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={
                            item.status_pagamento === "aprovado"
                              ? "bg-green-500/10 text-green-600 border-green-500/20"
                              : item.status_pagamento === "pendente"
                              ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                              : "bg-red-500/10 text-red-600 border-red-500/20"
                          }
                        >
                          {item.status_pagamento}
                        </Badge>
                        <span>{item.nome}</span>
                        <span className="text-muted-foreground">
                          {new Date(item.created_at).toLocaleDateString("pt-BR")}
                        </span>
                        <span className="font-medium">R$ {Number(item.valor).toFixed(2).replace(".", ",")}</span>
                      </div>
                      <Button
                          variant="ghost"
                          size="sm"
                          disabled={actionId === item.id}
                          onClick={() => handleDelete(item)}
                          className="text-red-600 hover:bg-red-500/10"
                          title="Excluir permanentemente"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Carteirinha Modal */}
      <Dialog open={!!carteirinhaModal} onOpenChange={() => setCarteirinhaModal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Carteirinha de Estudante</DialogTitle>
          </DialogHeader>
          {carteirinhaModal && (
            <img src={carteirinhaModal} alt="Carteirinha de estudante" className="w-full rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
