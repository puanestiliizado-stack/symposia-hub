import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Download,
  Award,
  RefreshCw,
  FileDown,
  Settings,
  AlertCircle,
  CheckCircle2,
  FileArchive,
} from "lucide-react";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";
import {
  DEFAULT_TEMPLATE,
  downloadCertificate,
  generateCertificatePDF,
  type CertificateTemplate,
} from "@/lib/certificate";
import JSZip from "jszip";

type Inscrito = Tables<"inscritos">;

const PERFIL_OPTIONS = [
  { value: "todos", label: "Todos os perfis" },
  { value: "pai_cuidador", label: "Pai/Cuidador" },
  { value: "profissional_saude", label: "Prof. Saúde" },
  { value: "educador", label: "Educador" },
  { value: "estudante", label: "Estudante" },
];

const STATUS_OPTIONS = [
  { value: "elegivel", label: "Elegíveis (aprovado + presente)" },
  { value: "aprovado", label: "Aprovado (sem presença)" },
  { value: "presente", label: "Presente (qualquer status)" },
  { value: "pendente", label: "Pendente" },
  { value: "todos", label: "Todos (exceto cancelados)" },
];

const TEMPLATE_KEY = "certificate_template_v1";
const TEMPLATE_NAME = "default";

function loadLocalTemplate(): CertificateTemplate {
  try {
    const raw = localStorage.getItem(TEMPLATE_KEY);
    if (raw) return { ...DEFAULT_TEMPLATE, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_TEMPLATE;
}

function cacheLocalTemplate(t: CertificateTemplate) {
  try { localStorage.setItem(TEMPLATE_KEY, JSON.stringify(t)); } catch {}
}

async function loadRemoteTemplate(): Promise<CertificateTemplate | null> {
  const { data, error } = await supabase
    .from("certificate_templates")
    .select("template")
    .eq("nome", TEMPLATE_NAME)
    .maybeSingle();
  if (error || !data) return null;
  return { ...DEFAULT_TEMPLATE, ...(data.template as Partial<CertificateTemplate>) };
}

async function saveRemoteTemplate(t: CertificateTemplate): Promise<void> {
  const { error } = await supabase
    .from("certificate_templates")
    .upsert(
      { nome: TEMPLATE_NAME, template: t as any },
      { onConflict: "nome" }
    );
  if (error) throw error;
}

function isEligible(i: Inscrito): boolean {
  return i.status_pagamento === "aprovado" && (i as any).presente === true;
}

function eligibilityIssues(i: Inscrito): string[] {
  const issues: string[] = [];
  if (i.status_pagamento !== "aprovado") issues.push("pagamento não aprovado");
  if (!(i as any).presente) issues.push("presença não confirmada");
  return issues;
}

export default function Certificados() {
  const [data, setData] = useState<Inscrito[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchNome, setSearchNome] = useState("");
  const [searchCpf, setSearchCpf] = useState("");
  const [perfilFilter, setPerfilFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("elegivel");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [updating, setUpdating] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const [templateOpen, setTemplateOpen] = useState(false);
  const [template, setTemplate] = useState<CertificateTemplate>(DEFAULT_TEMPLATE);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [templateLoaded, setTemplateLoaded] = useState(false);

  useEffect(() => {
    // Optimistic load from cache, then sync from DB
    setTemplate(loadLocalTemplate());
    (async () => {
      try {
        const remote = await loadRemoteTemplate();
        if (remote) {
          setTemplate(remote);
          cacheLocalTemplate(remote);
        }
      } catch (e) {
        console.warn("Falha ao carregar modelo remoto", e);
      } finally {
        setTemplateLoaded(true);
      }
    })();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("inscritos")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setData(data || []);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao carregar inscritos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    let list = data.filter((i) => i.status_pagamento !== "cancelado");
    if (statusFilter === "elegivel") list = list.filter(isEligible);
    else if (statusFilter === "aprovado")
      list = list.filter((i) => i.status_pagamento === "aprovado");
    else if (statusFilter === "presente")
      list = list.filter((i) => (i as any).presente === true);
    else if (statusFilter === "pendente")
      list = list.filter((i) => i.status_pagamento === "pendente");

    if (perfilFilter !== "todos") list = list.filter((i) => i.perfil === perfilFilter);
    if (searchNome.trim()) {
      const q = searchNome.toLowerCase();
      list = list.filter((i) => i.nome.toLowerCase().includes(q));
    }
    if (searchCpf.trim()) {
      const q = searchCpf.replace(/\D/g, "");
      list = list.filter((i) => (i.cpf || "").replace(/\D/g, "").includes(q));
    }
    return list;
  }, [data, statusFilter, perfilFilter, searchNome, searchCpf]);

  const stats = useMemo(() => {
    const total = data.filter((i) => i.status_pagamento !== "cancelado").length;
    const elegiveis = data.filter(isEligible).length;
    const presentes = data.filter((i) => (i as any).presente === true).length;
    const aprovados = data.filter((i) => i.status_pagamento === "aprovado").length;
    return { total, elegiveis, presentes, aprovados };
  }, [data]);

  // Toggle presença
  const togglePresente = async (item: Inscrito, value: boolean) => {
    setUpdating(item.id);
    try {
      const { error } = await supabase
        .from("inscritos")
        .update({ presente: value } as any)
        .eq("id", item.id);
      if (error) throw error;
      setData((prev) =>
        prev.map((i) => (i.id === item.id ? ({ ...i, presente: value } as any) : i))
      );
      toast.success(`Presença de ${item.nome} ${value ? "confirmada" : "removida"}`);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao atualizar presença");
    } finally {
      setUpdating(null);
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
    const eligibleVisible = filtered.filter(isEligible).map((i) => i.id);
    if (eligibleVisible.every((id) => selected.has(id)) && eligibleVisible.length > 0) {
      setSelected((prev) => {
        const n = new Set(prev);
        eligibleVisible.forEach((id) => n.delete(id));
        return n;
      });
    } else {
      setSelected((prev) => {
        const n = new Set(prev);
        eligibleVisible.forEach((id) => n.add(id));
        return n;
      });
    }
  };

  // Single PDF
  const handleDownloadSingle = async (item: Inscrito) => {
    if (!isEligible(item)) {
      toast.error(`Não elegível: ${eligibilityIssues(item).join(", ")}`);
      return;
    }
    await downloadCertificate(
      {
        nome: item.nome,
        cpf: item.cpf,
        perfil: PERFIL_LABELS[item.perfil as keyof typeof PERFIL_LABELS],
        ingresso: TICKET_TYPES[item.tipo_ingresso as keyof typeof TICKET_TYPES]?.name,
        token: item.access_token,
      },
      template
    );
    toast.success("Certificado gerado");
  };

  // Bulk ZIP
  const handleDownloadBulk = async () => {
    const items = data.filter((i) => selected.has(i.id) && isEligible(i));
    if (items.length === 0) {
      toast.error("Selecione ao menos um inscrito elegível");
      return;
    }
    setBulkBusy(true);
    try {
      const zip = new JSZip();
      for (const item of items) {
        const doc = await generateCertificatePDF(
          {
            nome: item.nome,
            cpf: item.cpf,
            perfil: PERFIL_LABELS[item.perfil as keyof typeof PERFIL_LABELS],
            ingresso: TICKET_TYPES[item.tipo_ingresso as keyof typeof TICKET_TYPES]?.name,
            token: item.access_token,
          },
          template
        );
        const safe = item.nome.replace(/[^a-z0-9]+/gi, "_").toLowerCase();
        zip.file(`certificado_${safe}.pdf`, doc.output("blob"));
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificados_${new Date().toISOString().split("T")[0]}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`${items.length} certificado(s) gerado(s)`);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao gerar certificados em lote");
    } finally {
      setBulkBusy(false);
    }
  };

  const exportCSV = () => {
    if (filtered.length === 0) {
      toast.error("Nenhum inscrito para exportar");
      return;
    }
    const headers = ["nome", "cpf", "email", "whatsapp", "perfil", "ingresso", "status_pagamento", "presente"];
    const escape = (v: string) => `"${(v || "").replace(/"/g, '""')}"`;
    const rows = filtered.map((i) => [
      escape(i.nome),
      escape(i.cpf || ""),
      escape(i.email),
      escape(i.whatsapp),
      escape(PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS] || i.perfil),
      escape(TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name || i.tipo_ingresso),
      escape(i.status_pagamento),
      (i as any).presente ? "sim" : "não",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificados_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${filtered.length} registro(s) exportado(s)`);
  };

  const formatCpf = (cpf: string | null) => {
    if (!cpf) return "—";
    const d = cpf.replace(/\D/g, "");
    if (d.length !== 11) return cpf;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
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
      render: (i: Inscrito) => {
        const eligible = isEligible(i);
        return (
          <Checkbox
            checked={selected.has(i.id)}
            disabled={!eligible}
            onCheckedChange={() => toggleSelect(i.id)}
            aria-label={`Selecionar ${i.nome}`}
          />
        );
      },
    },
    {
      key: "nome",
      header: "Nome completo",
      searchable: true,
      render: (i: Inscrito) => <span className="font-medium">{i.nome}</span>,
    },
    {
      key: "cpf",
      header: "CPF",
      render: (i: Inscrito) => <span className="font-mono text-xs">{formatCpf(i.cpf)}</span>,
    },
    { key: "email", header: "E-mail", render: (i: Inscrito) => <span className="text-sm">{i.email}</span> },
    { key: "whatsapp", header: "WhatsApp", render: (i: Inscrito) => <span className="text-sm">{i.whatsapp}</span> },
    {
      key: "perfil",
      header: "Perfil",
      render: (i: Inscrito) => PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS] || i.perfil,
    },
    {
      key: "tipo_ingresso",
      header: "Ingresso",
      render: (i: Inscrito) => TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name || i.tipo_ingresso,
    },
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
          disabled={updating === i.id}
          onCheckedChange={(v) => togglePresente(i, v)}
        />
      ),
    },
    {
      key: "created_at",
      header: "Cadastro",
      render: (i: Inscrito) => new Date(i.created_at).toLocaleDateString("pt-BR"),
    },
    {
      key: "acoes",
      header: "Certificado",
      render: (i: Inscrito) => {
        const eligible = isEligible(i);
        const issues = eligibilityIssues(i);
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    size="sm"
                    variant={eligible ? "default" : "outline"}
                    disabled={!eligible}
                    onClick={() => handleDownloadSingle(i)}
                  >
                    <FileDown className="w-4 h-4 mr-1" />
                    PDF
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                {eligible ? (
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Pronto para emissão
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Falta: {issues.join(", ")}
                  </span>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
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
            Certificados
          </h1>
          <p className="text-sm text-muted-foreground">
            Elegíveis: pagamento <strong>aprovado</strong> e <strong>presença confirmada</strong>.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setTemplateOpen(true)}>
            <Settings className="w-4 h-4 mr-2" />
            Modelo
          </Button>
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button variant="outline" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            CSV
          </Button>
          <Button onClick={handleDownloadBulk} disabled={bulkBusy || selected.size === 0}>
            <FileArchive className="w-4 h-4 mr-2" />
            {bulkBusy ? "Gerando..." : `Emitir em lote (${selected.size})`}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total ativo", value: stats.total },
          { label: "Pagamento aprovado", value: stats.aprovados },
          { label: "Presença confirmada", value: stats.presentes },
          { label: "Elegíveis ao certificado", value: stats.elegiveis, highlight: true },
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
          <Input placeholder="Buscar por nome..." value={searchNome} onChange={(e) => setSearchNome(e.target.value)} />
          <Input placeholder="Buscar por CPF..." value={searchCpf} onChange={(e) => setSearchCpf(e.target.value)} />
          <Select value={perfilFilter} onValueChange={setPerfilFilter}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {PERFIL_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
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
          <button
            className="text-primary underline"
            onClick={() => setSelected(new Set())}
          >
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
        emptyDescription="Ajuste os filtros ou marque presença para emitir certificados."
        itemsPerPage={20}
      />

      {/* Template Editor + Live Preview */}
      <Dialog open={templateOpen} onOpenChange={setTemplateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>Modelo do Certificado</DialogTitle>
            <DialogDescription>
              Personalize o conteúdo. Use <code>{"{{nome}}"}</code> e <code>{"{{cargaHoraria}}"}</code> no corpo. A prévia atualiza em tempo real.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
            {/* Editor */}
            <div className="space-y-3">
              <div>
                <Label>Título do evento</Label>
                <Input value={template.eventoTitulo} onChange={(e) => setTemplate({ ...template, eventoTitulo: e.target.value })} />
              </div>
              <div>
                <Label>Subtítulo</Label>
                <Input value={template.eventoSubtitulo} onChange={(e) => setTemplate({ ...template, eventoSubtitulo: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Cidade / Data</Label>
                  <Input value={template.cidadeData} onChange={(e) => setTemplate({ ...template, cidadeData: e.target.value })} />
                </div>
                <div>
                  <Label>Carga horária</Label>
                  <Input value={template.cargaHoraria} onChange={(e) => setTemplate({ ...template, cargaHoraria: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Texto do corpo</Label>
                <Textarea
                  rows={5}
                  value={template.textoCorpo}
                  onChange={(e) => setTemplate({ ...template, textoCorpo: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Assinatura</Label>
                  <Input value={template.assinatura} onChange={(e) => setTemplate({ ...template, assinatura: e.target.value })} />
                </div>
                <div>
                  <Label>Cargo / Instituição</Label>
                  <Input value={template.cargo} onChange={(e) => setTemplate({ ...template, cargo: e.target.value })} />
                </div>
              </div>

              {/* Layout controls */}
              <div className="pt-3 border-t space-y-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">
                  Layout & Tipografia
                </p>
                <div>
                  <Label>Fonte</Label>
                  <Select
                    value={template.fonte}
                    onValueChange={(v) => setTemplate({ ...template, fonte: v as any })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="helvetica">Helvetica (sans-serif)</SelectItem>
                      <SelectItem value="times">Times (serifa clássica)</SelectItem>
                      <SelectItem value="courier">Courier (monoespaçada)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="flex justify-between">
                    <span>Escala da fonte</span>
                    <span className="text-muted-foreground text-xs">{template.escala.toFixed(2)}x</span>
                  </Label>
                  <input
                    type="range"
                    min={0.6}
                    max={1.6}
                    step={0.05}
                    value={template.escala}
                    onChange={(e) => setTemplate({ ...template, escala: parseFloat(e.target.value) })}
                    className="w-full accent-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="flex justify-between">
                      <span>Margem horizontal</span>
                      <span className="text-muted-foreground text-xs">{template.margemH}mm</span>
                    </Label>
                    <input
                      type="range"
                      min={4}
                      max={30}
                      step={1}
                      value={template.margemH}
                      onChange={(e) => setTemplate({ ...template, margemH: parseInt(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div>
                    <Label className="flex justify-between">
                      <span>Margem vertical</span>
                      <span className="text-muted-foreground text-xs">{template.margemV}mm</span>
                    </Label>
                    <input
                      type="range"
                      min={4}
                      max={30}
                      step={1}
                      value={template.margemV}
                      onChange={(e) => setTemplate({ ...template, margemV: parseInt(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTemplate({ ...template, fonte: "helvetica", escala: 1, margemH: 8, margemV: 8 })}
                  className="text-xs text-primary underline"
                >
                  Resetar layout
                </button>
              </div>
            </div>
            <div className="space-y-2 lg:sticky lg:top-0 lg:self-start">
              <Label className="flex items-center justify-between">
                <span>Prévia em tempo real</span>
                <span className="text-xs font-normal text-muted-foreground">A4 paisagem</span>
              </Label>
              <CertificatePreview template={template} />
              <p className="text-xs text-muted-foreground">
                Nome de exemplo: <strong>Maria da Silva</strong>. Ao emitir, será substituído pelo nome real do inscrito.
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              disabled={savingTemplate}
              onClick={async () => {
                setSavingTemplate(true);
                try {
                  await saveRemoteTemplate(DEFAULT_TEMPLATE);
                  cacheLocalTemplate(DEFAULT_TEMPLATE);
                  setTemplate(DEFAULT_TEMPLATE);
                  toast.success("Modelo restaurado e salvo");
                } catch (e) {
                  console.error(e);
                  toast.error("Erro ao restaurar modelo no banco");
                } finally {
                  setSavingTemplate(false);
                }
              }}
            >
              Restaurar padrão
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                downloadCertificate(
                  { nome: "Maria da Silva (prévia)", cpf: "000.000.000-00", token: "PREVIEW-TOKEN" },
                  template
                )
              }
            >
              Baixar prévia
            </Button>
            <Button
              disabled={savingTemplate || !templateLoaded}
              onClick={async () => {
                setSavingTemplate(true);
                try {
                  await saveRemoteTemplate(template);
                  cacheLocalTemplate(template);
                  setTemplateOpen(false);
                  toast.success("Modelo salvo no banco");
                } catch (e) {
                  console.error(e);
                  toast.error("Erro ao salvar modelo");
                } finally {
                  setSavingTemplate(false);
                }
              }}
            >
              {savingTemplate ? "Salvando..." : "Salvar modelo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CertificatePreview({ template }: { template: CertificateTemplate }) {
  const [dataUrl, setDataUrl] = useState<string>("");
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const doc = await generateCertificatePDF(
          { nome: "Maria da Silva", cpf: "000.000.000-00", token: "PREVIEW-TOKEN" },
          template
        );
        if (!cancelled) setDataUrl(doc.output("datauristring"));
      } catch (e) {
        console.error("Preview error:", e);
        if (!cancelled) setDataUrl("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [template]);

  if (!dataUrl) {
    return (
      <div className="aspect-[1.414/1] w-full bg-muted rounded-md flex items-center justify-center text-sm text-muted-foreground border">
        Gerando prévia...
      </div>
    );
  }

  return (
    <div className="aspect-[1.414/1] w-full bg-muted rounded-md overflow-hidden border">
      <iframe
        title="Prévia do certificado"
        src={`${dataUrl}#toolbar=0&navpanes=0&view=FitH`}
        className="w-full h-full"
      />
    </div>
  );
}
