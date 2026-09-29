import { useEffect, useState, useMemo } from "react";
import { EDITION_II_ID } from "@/config/editions";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { RefreshCw, DollarSign, Clock, XCircle, CheckCircle } from "lucide-react";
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
        .select("*, inscritos!inner(nome, email, edition_id)").eq("inscritos.edition_id", EDITION_II_ID)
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
    return () => { supabase.removeChannel(channel); };
  }, []);

  const stats = useMemo(() => {
    const aprovados = pagamentos.filter((p) => p.status === "aprovado");
    const pendentes = pagamentos.filter((p) => p.status === "pendente");
    const cancelados = pagamentos.filter((p) => p.status === "cancelado");
    return {
      totalAprovado: aprovados.reduce((sum, p) => sum + Number(p.valor), 0),
      countAprovado: aprovados.length,
      countPendente: pendentes.length,
      countCancelado: cancelados.length,
    };
  }, [pagamentos]);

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
          R$ {Number(item.valor).toFixed(2).replace(".", ",")}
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Pagamentos</h2>
          <p className="text-muted-foreground text-sm">
            {pagamentos.length} pagamento{pagamentos.length !== 1 ? "s" : ""} registrado{pagamentos.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchPagamentos}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <DollarSign className="w-5 h-5 text-green-600 mb-1" />
            <p className="text-lg font-bold text-green-600">
              R$ {stats.totalAprovado.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-muted-foreground">Receita Confirmada</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <CheckCircle className="w-5 h-5 text-green-600 mb-1" />
            <p className="text-2xl font-bold text-green-600">{stats.countAprovado}</p>
            <p className="text-xs text-muted-foreground">Aprovados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <Clock className="w-5 h-5 text-yellow-600 mb-1" />
            <p className="text-2xl font-bold text-yellow-600">{stats.countPendente}</p>
            <p className="text-xs text-muted-foreground">Pendentes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex flex-col items-center text-center">
            <XCircle className="w-5 h-5 text-red-600 mb-1" />
            <p className="text-2xl font-bold text-red-600">{stats.countCancelado}</p>
            <p className="text-xs text-muted-foreground">Cancelados</p>
          </CardContent>
        </Card>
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
