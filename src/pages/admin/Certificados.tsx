import { useEffect, useMemo, useState } from "react";
import { EDITION_II_ID } from "@/config/editions";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Download,
  Award,
  RefreshCw,
  FileDown,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import { generateOfficialCertificateBlob } from "@/lib/certificateOfficial";
import { CertificateTemplateManager } from "@/components/admin/CertificateTemplateManager";

type Inscrito = Tables<"inscritos">;
type Certificado = Tables<"certificados_emitidos">;

const PERFIL_OPTIONS = [
  { value: "todos", label: "Todos os perfis" },
  { value: "pai_cuidador", label: "Pai/Cuidador" },
  { value: "profissional_saude", label: "Prof. Saúde" },
  { value: "educador", label: "Educador" },
  { value: "estudante", label: "Estudante" },
];

const STATUS_OPTIONS = [
  { value: "aprovado", label: "Aprovados (elegíveis)" },
  { value: "aprovado_presente", label: "Aprovados + presença confirmada" },
  { value: "ja_emitidos", label: "Já emitidos" },
  { value: "ja_enviados", label: "Já enviados por e-mail" },
  { value: "todos", label: "Todos (exceto cancelados)" },
];

function isEligible(i: Inscrito): boolean {
  return i.status_pagamento === "aprovado";
}

function formatCpf(cpf: string | null) {
  if (!cpf) return "—";
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11) return cpf;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function safeFileName(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .toLowerCase();
}

export default function Certificados() {
  const [inscritos, setInscritos] = useState<Inscrito[]>([]);
  const [certs, setCerts] = useState<Record<string, Certificado>>({});
  const [loading, setLoading] = useState(true);
  const [searchNome, setSearchNome] = useState("");
  const [searchCpf, setSearchCpf] = useState("");
  const [perfilFilter, setPerfilFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("aprovado");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [working, setWorking] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkStats, setBulkStats] = useState<{
    total: number;
    done: number;
    sent: number;
    skipped: number;
    errors: number;
  } | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [{ data: ins, error: e1 }, { data: cs, error: e2 }] = await Promise.all([
        supabase.from("inscritos").select("*").eq("edition_id", EDITION_II_ID).order("created_at", { ascending: false }),
        supabase.from("certificados_emitidos").select("*"),
      ]);
      if (e1) throw e1;
      if (e2) throw e2;
      setInscritos(ins || []);
      const map: Record<string, Certificado> = {};
      (cs || []).forEach((c) => {
        map[c.inscrito_id] = c;
      });
      setCerts(map);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const filtered = useMemo(() => {
    let list = inscritos.filter((i) => i.status_pagamento !== "cancelado");
    if (statusFilter === "aprovado") list = list.filter(isEligible);
    else if (statusFilter === "aprovado_presente")
      list = list.filter((i) => isEligible(i) && (i as any).presente === true);
    else if (statusFilter === "ja_emitidos") list = list.filter((i) => certs[i.id]);
    else if (statusFilter === "ja_enviados")
      list = list.filter((i) => certs[i.id]?.status_envio === "enviado");

    if (perfilFilter !== "todos") list = list.filter((i) => i.perfil === perfilFilter);
    if (searchNome.trim()) {
      const q = searchNome.toLowerCase().trim();
      const qDigits = q.replace(/\D/g, "");
      list = list.filter((i) => {
        const nome = (i.nome || "").toLowerCase();
        const email = (i.email || "").toLowerCase();
        const wpp = (i.whatsapp || "").replace(/\D/g, "");
        const cpf = (i.cpf || "").replace(/\D/g, "");
        return (
          nome.includes(q) ||
          email.includes(q) ||
          (qDigits.length > 0 && (wpp.includes(qDigits) || cpf.includes(qDigits)))
        );
      });
    }
    if (searchCpf.trim()) {
      const q = searchCpf.replace(/\D/g, "");
      list = list.filter((i) => (i.cpf || "").replace(/\D/g, "").includes(q));
    }
    return list;
  }, [inscritos, statusFilter, perfilFilter, searchNome, searchCpf, certs]);

  const stats = useMemo(() => {
    const total = inscritos.filter((i) => i.status_pagamento !== "cancelado").length;
    const aprovados = inscritos.filter(isEligible).length;
    const emitidos = Object.keys(certs).length;
    const enviados = Object.values(certs).filter((c) => c.status_envio === "enviado").length;
    return { total, aprovados, emitidos, enviados };
  }, [inscritos, certs]);

  const togglePresente = async (item: Inscrito, value: boolean) => {
    setWorking(item.id);
    try {
      const { error } = await supabase
        .from("inscritos")
        .update({ presente: value } as any)
        .eq("id", item.id);
      if (error) throw error;
      setInscritos((prev) =>
        prev.map((i) => (i.id === item.id ? ({ ...i, presente: value } as any) : i))
      );
    } catch (e) {
      console.error(e);
      toast.error("Erro ao atualizar presença");
    } finally {
      setWorking(null);
    }
  };

  // Emite o certificado: gera PDF, sobe no Storage, cria/atualiza registro.
  // Retorna o registro atualizado.
  async function emitirCertificado(item: Inscrito, force = false): Promise<Certificado> {
    if (!isEligible(item)) {
      throw new Error("Pagamento não aprovado");
    }
    const existing = certs[item.id];
    if (existing && !force && existing.pdf_path) return existing;

    // 1) Upsert do registro para garantir certificate_token único
    let row = existing;
    if (!row) {
      const { data: ins, error: insErr } = await supabase
        .from("certificados_emitidos")
        .insert({
          inscrito_id: item.id,
          nome: item.nome,
          cpf: item.cpf,
          email: item.email,
          status_envio: "pendente",
        })
        .select()
        .single();
      if (insErr) throw insErr;
      row = ins as Certificado;
    }

    // 2) Gerar PDF
    const blob = await generateOfficialCertificateBlob({
      nome: item.nome,
      cpf: item.cpf,
      certificateToken: row.certificate_token,
      dataEmissao: row.emitido_em ?? new Date(),
    });

    // 3) Upload Storage (privado)
    const path = `${item.id}/${row.certificate_token}.pdf`;
    const { error: upErr } = await supabase.storage
      .from("certificados")
      .upload(path, blob, { upsert: true, contentType: "application/pdf" });
    if (upErr) throw upErr;

    // 4) Atualizar registro com caminho do PDF
    const { data: updated, error: updErr } = await supabase
      .from("certificados_emitidos")
      .update({
        pdf_path: path,
        pdf_url: path, // mantido por compat; consumir via signed URL
        emitido_em: new Date().toISOString(),
      })
      .eq("id", row.id)
      .select()
      .single();
    if (updErr) throw updErr;

    setCerts((prev) => ({ ...prev, [item.id]: updated as Certificado }));
    return updated as Certificado;
  }

  async function enviarEmail(certId: string): Promise<void> {
    const { data, error } = await supabase.functions.invoke("send-certificate-email", {
      body: { certificado_id: certId },
    });
    if (error) throw error;
    if (data && (data as any).error) throw new Error((data as any).error);
  }

  // Baixa o PDF localmente (gera + opcionalmente salva no Storage também)
  const handleBaixar = async (item: Inscrito) => {
    if (!isEligible(item)) {
      toast.error("Pagamento não aprovado");
      return;
    }
    setWorking(item.id);
    try {
      const cert = await emitirCertificado(item);
      const { data: signed, error } = await supabase.storage
        .from("certificados")
        .createSignedUrl(cert.pdf_path!, 60 * 5);
      if (error || !signed?.signedUrl) throw error || new Error("URL assinada falhou");
      const a = document.createElement("a");
      a.href = signed.signedUrl;
      a.download = `certificado_${safeFileName(item.nome)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success("Certificado emitido");
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Erro ao gerar certificado");
    } finally {
      setWorking(null);
    }
  };

  const handleEnviar = async (item: Inscrito) => {
    if (!isEligible(item)) {
      toast.error("Pagamento não aprovado");
      return;
    }
    setWorking(item.id);
    try {
      const cert = await emitirCertificado(item);
      await enviarEmail(cert.id);
      await fetchAll();
      toast.success(`Certificado enviado para ${item.email}`);
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Erro ao enviar");
    } finally {
      setWorking(null);
    }
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };
  const toggleSelectAll = () => {
    const ids = filtered.filter(isEligible).map((i) => i.id);
    if (ids.length > 0 && ids.every((id) => selected.has(id))) {
      setSelected((prev) => {
        const n = new Set(prev);
        ids.forEach((id) => n.delete(id));
        return n;
      });
    } else {
      setSelected((prev) => {
        const n = new Set(prev);
        ids.forEach((id) => n.add(id));
        return n;
      });
    }
  };

  const handleEnvioMassa = async (skipSent: boolean) => {
    const items = inscritos.filter((i) => selected.has(i.id) && isEligible(i));
    if (items.length === 0) {
      toast.error("Selecione ao menos um inscrito elegível");
      return;
    }
    setBulkBusy(true);
    setBulkStats({ total: items.length, done: 0, sent: 0, skipped: 0, errors: 0 });
    let sent = 0,
      skipped = 0,
      errors = 0,
      done = 0;
    for (const item of items) {
      try {
        const existing = certs[item.id];
        if (skipSent && existing?.status_envio === "enviado") {
          skipped++;
        } else {
          const cert = await emitirCertificado(item);
          await enviarEmail(cert.id);
          sent++;
        }
      } catch (e) {
        console.error("Falha em massa", item.id, e);
        errors++;
      } finally {
        done++;
        setBulkStats({ total: items.length, done, sent, skipped, errors });
      }
    }
    await fetchAll();
    setBulkBusy(false);
    toast.success(
      `Concluído. Enviados: ${sent} · Pulados: ${skipped} · Erros: ${errors}`
    );
  };

  const exportCSV = () => {
    if (filtered.length === 0) {
      toast.error("Nenhum inscrito para exportar");
      return;
    }
    const headers = [
      "nome",
      "cpf",
      "email",
      "perfil",
      "status_pagamento",
      "presente",
      "certificado_emitido",
      "status_envio",
    ];
    const esc = (v: string) => `"${(v || "").replace(/"/g, '""')}"`;
    const rows = filtered.map((i) => {
      const c = certs[i.id];
      return [
        esc(i.nome),
        esc(formatCpf(i.cpf)),
        esc(i.email),
        esc(PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS] || i.perfil),
        esc(i.status_pagamento),
        (i as any).presente ? "sim" : "não",
        c ? "sim" : "não",
        esc(c?.status_envio || ""),
      ].join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificados_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const eligibleVisibleIds = filtered.filter(isEligible).map((i) => i.id);
  const allEligibleSelected =
    eligibleVisibleIds.length > 0 && eligibleVisibleIds.every((id) => selected.has(id));

  const columns = [
    {
      key: "select",
      header: (
        <Checkbox
          checked={allEligibleSelected}
          onCheckedChange={toggleSelectAll}
          aria-label="Selecionar todos elegíveis"
        />
      ) as any,
      render: (i: Inscrito) => (
        <Checkbox
          checked={selected.has(i.id)}
          disabled={!isEligible(i)}
          onCheckedChange={() => toggleSelect(i.id)}
        />
      ),
    },
    {
      key: "nome",
      header: "Nome",
      render: (i: Inscrito) => <span className="font-medium">{i.nome}</span>,
    },
    {
      key: "cpf",
      header: "CPF",
      render: (i: Inscrito) => <span className="font-mono text-xs">{formatCpf(i.cpf)}</span>,
    },
    { key: "email", header: "E-mail", render: (i: Inscrito) => <span className="text-sm">{i.email}</span> },
    {
      key: "status_pagamento",
      header: "Pagamento",
      render: (i: Inscrito) => (
        <Badge variant={i.status_pagamento === "aprovado" ? "default" : "secondary"}>
          {i.status_pagamento}
        </Badge>
      ),
    },
    {
      key: "presente",
      header: "Presente",
      render: (i: Inscrito) => (
        <Switch
          checked={(i as any).presente === true}
          disabled={working === i.id}
          onCheckedChange={(v) => togglePresente(i, v)}
        />
      ),
    },
    {
      key: "certificado",
      header: "Certificado",
      render: (i: Inscrito) => {
        const c = certs[i.id];
        if (!c) return <span className="text-xs text-muted-foreground">não emitido</span>;
        if (c.status_envio === "enviado")
          return (
            <Badge variant="default" className="bg-emerald-600 gap-1">
              <CheckCircle2 className="w-3 h-3" /> enviado
            </Badge>
          );
        if (c.status_envio === "erro")
          return (
            <Badge variant="destructive" className="gap-1">
              <AlertCircle className="w-3 h-3" /> erro
            </Badge>
          );
        return <Badge variant="secondary">emitido</Badge>;
      },
    },
    {
      key: "acoes",
      header: "Ações",
      render: (i: Inscrito) => {
        const eligible = isEligible(i);
        const busy = working === i.id;
        return (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              disabled={!eligible || busy}
              onClick={() => handleBaixar(i)}
              title="Emitir e baixar PDF"
            >
              {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileDown className="w-3 h-3" />}
            </Button>
            <Button
              size="sm"
              disabled={!eligible || busy}
              onClick={() => handleEnviar(i)}
              title="Emitir e enviar por e-mail"
            >
              {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3" />}
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="w-6 h-6 text-primary" />
            Certificados Oficiais
          </h1>
          <p className="text-sm text-muted-foreground">
            Elegíveis: pagamento <strong>aprovado</strong>. Presença é apenas filtro opcional.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={fetchAll} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button variant="outline" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            CSV
          </Button>
          <Button
            onClick={() => handleEnvioMassa(true)}
            disabled={bulkBusy || selected.size === 0}
          >
            <Send className="w-4 h-4 mr-2" />
            {bulkBusy ? "Enviando..." : `Enviar em massa (${selected.size})`}
          </Button>
        </div>
      </div>
      <CertificateTemplateManager />


      {bulkStats && (
        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>
                Progresso: <strong>{bulkStats.done}</strong> / {bulkStats.total}
              </span>
              <span className="text-muted-foreground">
                ✓ {bulkStats.sent} enviados · ↷ {bulkStats.skipped} pulados · ✕ {bulkStats.errors} erros
              </span>
            </div>
            <Progress value={(bulkStats.done / bulkStats.total) * 100} />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total ativo", value: stats.total },
          { label: "Elegíveis (aprovados)", value: stats.aprovados, highlight: true },
          { label: "Certificados emitidos", value: stats.emitidos },
          { label: "Enviados por e-mail", value: stats.enviados },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-bold ${s.highlight ? "text-primary" : ""}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input placeholder="Buscar por nome, e-mail, WhatsApp ou CPF..." value={searchNome} onChange={(e) => setSearchNome(e.target.value)} />
          <Input placeholder="Filtrar por CPF..." value={searchCpf} onChange={(e) => setSearchCpf(e.target.value)} />
          <Select value={perfilFilter} onValueChange={setPerfilFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              {PERFIL_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="text-sm text-muted-foreground flex items-center justify-between flex-wrap gap-2">
        <span>{filtered.length} registro(s) na visão atual</span>
        {selected.size > 0 && (
          <button className="text-primary underline" onClick={() => setSelected(new Set())}>
            Limpar seleção ({selected.size})
          </button>
        )}
      </div>

      <DataTable
        data={filtered}
        columns={columns as any}
        loading={loading}
        searchPlaceholder="Busca rápida..."
        emptyMessage="Nenhum inscrito encontrado"
        emptyDescription="Ajuste os filtros para visualizar inscritos aprovados."
        itemsPerPage={20}
      />
    </div>
  );
}
