import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface Pagamento {
  id: string;
  valor: number;
  metodo: string;
  status: string;
  status_detail: string | null;
  motivo_recusa: string | null;
  referencia_externa: string | null;
  created_at: string;
  inscritos: {
    nome: string;
    email: string;
  } | null;
}

export default function Pagamentos() {
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPagamentos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("pagamentos")
        .select("*, inscritos(nome, email)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPagamentos((data as Pagamento[]) || []);
    } catch (error) {
      console.error("Error fetching pagamentos:", error);
      toast.error("Erro ao carregar pagamentos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPagamentos();

    const channel = supabase
      .channel("pagamentos-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "pagamentos" }, () => fetchPagamentos())
      .on("postgres_changes", { event: "*", schema: "public", table: "inscritos" }, () => fetchPagamentos())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      aprovado: "bg-green-500/10 text-green-600 border-green-500/20",
      pendente: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
      cancelado: "bg-red-500/10 text-red-600 border-red-500/20",
    };

    return (
      <Badge className={styles[status] || ""} variant="outline">
        {status}
      </Badge>
    );
  };

  const columns = [
    {
      key: "inscrito",
      header: "Inscrito",
      searchable: true,
      render: (item: Pagamento) => (
        <div>
          <p className="font-medium">{item.inscritos?.nome || "—"}</p>
          <p className="text-xs text-muted-foreground">{item.inscritos?.email}</p>
        </div>
      ),
    },
    {
      key: "valor",
      header: "Valor",
      render: (item: Pagamento) => (
        <span className="font-semibold text-primary">
          R$ {Number(item.valor).toFixed(2)}
        </span>
      ),
    },
    {
      key: "metodo",
      header: "Método",
      render: (item: Pagamento) => (
        <Badge variant="outline" className="capitalize">
          {item.metodo}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item: Pagamento) => getStatusBadge(item.status),
    },
    {
      key: "motivo_recusa",
      header: "Motivo Recusa",
      render: (item: Pagamento) => {
        if (!item.motivo_recusa && !item.status_detail) return <span className="text-muted-foreground">—</span>;
        return (
          <div className="max-w-[200px]">
            {item.status_detail && (
              <p className="text-xs font-medium text-destructive">{item.status_detail}</p>
            )}
            {item.motivo_recusa && (
              <p className="text-xs text-muted-foreground font-mono break-all">{item.motivo_recusa}</p>
            )}
          </div>
        );
      },
    },
    {
      key: "referencia_externa",
      header: "Referência",
      render: (item: Pagamento) => (
        <span className="font-mono text-xs text-muted-foreground">
          {item.referencia_externa || "—"}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Data",
      render: (item: Pagamento) =>
        new Date(item.created_at).toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
  ];

  const totalAprovado = pagamentos
    .filter((p) => p.status === "aprovado")
    .reduce((sum, p) => sum + Number(p.valor), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Pagamentos</h2>
          <p className="text-muted-foreground text-sm">
            {pagamentos.length} pagamento{pagamentos.length !== 1 ? "s" : ""} •{" "}
            <span className="text-green-600 font-medium">
              R$ {totalAprovado.toLocaleString("pt-BR")} aprovados
            </span>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchPagamentos}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      <DataTable
        data={pagamentos}
        columns={columns}
        loading={loading}
        searchPlaceholder="Buscar por inscrito..."
        emptyMessage="Nenhum pagamento encontrado"
        emptyDescription="Os pagamentos aparecerão aqui quando forem processados."
      />
    </div>
  );
}
