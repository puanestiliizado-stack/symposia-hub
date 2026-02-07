import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, RefreshCw } from "lucide-react";
import { PERFIL_LABELS } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Lead = Tables<"leads">;

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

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
  }, []);

  const exportCSV = () => {
    if (leads.length === 0) {
      toast.error("Nenhum lead para exportar");
      return;
    }

    const headers = ["Nome", "WhatsApp", "Perfil", "Status", "Data"];
    const rows = leads.map((l) => [
      `"${l.nome}"`,
      l.whatsapp,
      PERFIL_LABELS[l.perfil as keyof typeof PERFIL_LABELS],
      l.status,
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
      key: "whatsapp",
      header: "WhatsApp",
      searchable: true,
      render: (item: Lead) => item.whatsapp,
    },
    {
      key: "perfil",
      header: "Perfil",
      render: (item: Lead) =>
        PERFIL_LABELS[item.perfil as keyof typeof PERFIL_LABELS] || item.perfil,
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
              : ""
          }
        >
          {item.status}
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Leads</h2>
          <p className="text-muted-foreground text-sm">
            {leads.length} lead{leads.length !== 1 ? "s" : ""} no total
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

      <DataTable
        data={leads}
        columns={columns}
        loading={loading}
        searchPlaceholder="Buscar por nome ou WhatsApp..."
        emptyMessage="Nenhum lead encontrado"
        emptyDescription="Os leads aparecerão aqui quando se cadastrarem."
      />
    </div>
  );
}
