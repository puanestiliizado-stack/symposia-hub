import { useEffect, useState } from "react";
import { EDITION_II_ID } from "@/config/editions";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, RefreshCw, Filter } from "lucide-react";
import { PERFIL_LABELS } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Lead = Tables<"leads"> & { email?: string | null; inscrito_id?: string | null };

type StatusFilter = "todos" | "lead" | "convertido";

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");

  const fetchLeads = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("leads")
        .select("*").eq("edition_id", EDITION_II_ID)
        .order("created_at", { ascending: false });

      if (statusFilter !== "todos") {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setLeads(data || []);
    } catch (error) {
      console.error("Error fetching leads:", error);
      toast.error("Erro ao carregar leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();

    const channel = supabase
      .channel("leads-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchLeads())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [statusFilter]);

  const exportCSV = () => {
    if (leads.length === 0) {
      toast.error("Nenhum lead para exportar");
      return;
    }

    const headers = ["Nome", "Email", "WhatsApp", "Perfil", "Status", "Origem", "Data"];
    const rows = leads.map((l) => [
      `"${l.nome}"`,
      l.email || "",
      l.whatsapp,
      PERFIL_LABELS[l.perfil as keyof typeof PERFIL_LABELS],
      l.status,
      l.inscrito_id ? "Inscrição" : "Interesse",
      new Date(l.created_at).toLocaleDateString("pt-BR"),
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("CSV exportado com sucesso!");
  };

  const columns = [
    {
      key: "nome",
      header: "Nome",
      searchable: true,
      render: (item: Lead) => <span className="font-medium">{item.nome}</span>,
    },
    {
      key: "email",
      header: "Email",
      searchable: true,
      render: (item: Lead) => (
        <span className="text-sm">
          {item.email ? (
            <a href={`mailto:${item.email}`} className="text-primary hover:underline">{item.email}</a>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </span>
      ),
    },
    {
      key: "whatsapp",
      header: "WhatsApp",
      searchable: true,
      render: (item: Lead) => {
        const numero = item.whatsapp.replace(/\D/g, "");
        const isPendente = item.status === "lead";
        const mensagem = isPendente
          ? encodeURIComponent("Olá! Aproveite agora o desconto de 10% OFF no PIX para o II Simpósio TEA & TDAH! Inscreva-se: " + (typeof window !== "undefined" ? window.location.origin : ""))
          : "";
        const href = isPendente
          ? `https://wa.me/55${numero}?text=${mensagem}`
          : `https://wa.me/55${numero}`;
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {item.whatsapp}
          </a>
        );
      },
    },
    {
      key: "perfil",
      header: "Perfil",
      render: (item: Lead) =>
        PERFIL_LABELS[item.perfil as keyof typeof PERFIL_LABELS] || item.perfil,
    },
    {
      key: "origem",
      header: "Origem",
      render: (item: Lead) => (
        <Badge variant="outline" className={item.inscrito_id ? "border-primary/30 text-primary" : ""}>
          {item.inscrito_id ? "Inscrição" : "Interesse"}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item: Lead) => (
        <Badge
          variant={item.status === "convertido" ? "default" : "secondary"}
          className={
            item.status === "convertido"
              ? "bg-green-500/10 text-green-600 border-green-500/20"
              : "bg-yellow-500/10 text-yellow-700 border-yellow-500/20"
          }
        >
          {item.status === "convertido" ? "Pago" : "Pendente"}
        </Badge>
      ),
    },
    {
      key: "created_at",
      header: "Data",
      render: (item: Lead) =>
        new Date(item.created_at).toLocaleDateString("pt-BR"),
    },
  ];

  const filterButtons: { label: string; value: StatusFilter }[] = [
    { label: "Todos", value: "todos" },
    { label: "Pendentes", value: "lead" },
    { label: "Pagos", value: "convertido" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Leads & Inscritos</h2>
          <p className="text-muted-foreground text-sm">
            {leads.length} registro{leads.length !== 1 ? "s" : ""} — controle total de contatos
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchLeads}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Button size="sm" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex gap-2">
        {filterButtons.map((f) => (
          <Button
            key={f.value}
            variant={statusFilter === f.value ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <DataTable
        data={leads}
        columns={columns}
        loading={loading}
        searchPlaceholder="Buscar por nome, email ou WhatsApp..."
        emptyMessage="Nenhum lead encontrado"
        emptyDescription="Os leads aparecerão aqui quando se cadastrarem."
      />
    </div>
  );
}
