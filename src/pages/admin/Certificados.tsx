import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Award, RefreshCw } from "lucide-react";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Inscrito = Tables<"inscritos">;

const PERFIL_OPTIONS = [
  { value: "todos", label: "Todos os perfis" },
  { value: "pai_cuidador", label: "Pai/Cuidador" },
  { value: "profissional_saude", label: "Prof. Saúde" },
  { value: "educador", label: "Educador" },
  { value: "estudante", label: "Estudante" },
];

const STATUS_OPTIONS = [
  { value: "aprovado", label: "Aprovado / Presente" },
  { value: "pendente", label: "Pendente" },
  { value: "todos", label: "Todos elegíveis" },
];

export default function Certificados() {
  const [data, setData] = useState<Inscrito[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchNome, setSearchNome] = useState("");
  const [searchCpf, setSearchCpf] = useState("");
  const [perfilFilter, setPerfilFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("aprovado");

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
    let list = data;
    if (statusFilter === "aprovado") list = list.filter((i) => i.status_pagamento === "aprovado");
    else if (statusFilter === "pendente") list = list.filter((i) => i.status_pagamento === "pendente");
    else list = list.filter((i) => i.status_pagamento !== "cancelado");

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

  const exportCSV = () => {
    if (filtered.length === 0) {
      toast.error("Nenhum inscrito para exportar");
      return;
    }
    const headers = ["nome", "cpf", "email", "whatsapp", "perfil", "ingresso", "status_pagamento"];
    const escape = (v: string) => `"${(v || "").replace(/"/g, '""')}"`;
    const rows = filtered.map((i) => [
      escape(i.nome),
      escape(i.cpf || ""),
      escape(i.email),
      escape(i.whatsapp),
      escape(PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS] || i.perfil),
      escape(TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name || i.tipo_ingresso),
      escape(i.status_pagamento),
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

  const columns = [
    { key: "nome", header: "Nome completo", searchable: true, render: (i: Inscrito) => <span className="font-medium">{i.nome}</span> },
    { key: "cpf", header: "CPF", searchable: true, render: (i: Inscrito) => <span className="font-mono text-xs">{formatCpf(i.cpf)}</span> },
    { key: "email", header: "E-mail", searchable: true, render: (i: Inscrito) => <span className="text-sm">{i.email}</span> },
    { key: "whatsapp", header: "WhatsApp", render: (i: Inscrito) => <span className="text-sm">{i.whatsapp}</span> },
    { key: "perfil", header: "Perfil", render: (i: Inscrito) => PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS] || i.perfil },
    { key: "tipo_ingresso", header: "Ingresso", render: (i: Inscrito) => TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name || i.tipo_ingresso },
    {
      key: "status_pagamento",
      header: "Status",
      render: (i: Inscrito) => (
        <Badge variant={i.status_pagamento === "aprovado" ? "default" : "secondary"}>
          {i.status_pagamento}
        </Badge>
      ),
    },
    { key: "created_at", header: "Cadastro", render: (i: Inscrito) => new Date(i.created_at).toLocaleDateString("pt-BR") },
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
            Inscritos elegíveis para emissão de certificado do Simpósio.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input placeholder="Buscar por nome..." value={searchNome} onChange={(e) => setSearchNome(e.target.value)} />
          <Input placeholder="Buscar por CPF..." value={searchCpf} onChange={(e) => setSearchCpf(e.target.value)} />
          <Select value={perfilFilter} onValueChange={setPerfilFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              {PERFIL_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent position="popper">
              {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="text-sm text-muted-foreground">
        {filtered.length} inscrito(s) elegível(is) para certificado
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        loading={loading}
        searchPlaceholder="Busca rápida..."
        emptyMessage="Nenhum inscrito encontrado"
        emptyDescription="Ajuste os filtros para visualizar os inscritos elegíveis."
      />
    </div>
  );
}
