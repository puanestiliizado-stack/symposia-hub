import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DataTable } from "@/components/admin/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, RefreshCw, ImageIcon, Mail } from "lucide-react";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

type Inscrito = Tables<"inscritos">;

export default function Inscritos() {
  const [inscritos, setInscritos] = useState<Inscrito[]>([]);
  const [loading, setLoading] = useState(true);
  const [carteirinhaModal, setCarteirinhaModal] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const sendEmails = async (options?: { only_approved?: boolean; force_resend?: boolean }) => {
    setResending(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await supabase.functions.invoke("resend-emails-batch", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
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
        .select("*")
        .eq("status_pagamento", "aprovado")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setInscritos(data || []);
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

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const exportCSV = () => {
    if (inscritos.length === 0) {
      toast.error("Nenhum inscrito para exportar");
      return;
    }

    const headers = ["Nome", "Email", "WhatsApp", "Perfil", "Ingresso", "Valor", "Status", "Data"];
    const rows = inscritos.map((i) => [
      `"${i.nome}"`,
      i.email,
      i.whatsapp,
      PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS],
      TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name,
      i.valor,
      i.status_pagamento,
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

  const columns = [
    {
      key: "nome",
      header: "Nome",
      searchable: true,
      render: (item: Inscrito) => (
        <span className="font-medium">{item.nome}</span>
      ),
    },
    {
      key: "cpf",
      header: "CPF",
      searchable: true,
      render: (item: Inscrito) => {
        const cpf = (item as any).cpf;
        if (!cpf) return "—";
        const digits = cpf.replace(/\D/g, "");
        if (digits.length === 11) {
          return `***.***.*${digits.slice(7, 9)}-${digits.slice(9)}`;
        }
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
      render: (item: Inscrito) => item.whatsapp,
    },
    {
      key: "perfil",
      header: "Perfil",
      render: (item: Inscrito) =>
        PERFIL_LABELS[item.perfil as keyof typeof PERFIL_LABELS] || item.perfil,
    },
    {
      key: "tipo_ingresso",
      header: "Ingresso",
      render: (item: Inscrito) => (
        <Badge variant="outline">
          {TICKET_TYPES[item.tipo_ingresso as keyof typeof TICKET_TYPES]?.name ||
            item.tipo_ingresso}
        </Badge>
      ),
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
              : ""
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
        // carteirinha_url is now just the filename (e.g. "uuid.jpg")
        const path = url.includes('/') ? url.split('/carteirinhas/').pop() || url : url;
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              const { data } = await supabase.storage
                .from('carteirinhas')
                .createSignedUrl(path, 3600);
              if (data?.signedUrl) {
                setCarteirinhaModal(data.signedUrl);
              } else {
                toast.error("Erro ao carregar carteirinha");
              }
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
      render: (item: Inscrito) =>
        new Date(item.created_at).toLocaleDateString("pt-BR"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Inscritos</h2>
          <p className="text-muted-foreground text-sm">
            {inscritos.length} inscrito{inscritos.length !== 1 ? "s" : ""} no total
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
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

      <DataTable
        data={inscritos}
        columns={columns}
        loading={loading}
        searchPlaceholder="Buscar por nome, email ou WhatsApp..."
        emptyMessage="Nenhum inscrito encontrado"
        emptyDescription="Os inscritos aparecerão aqui quando realizarem o cadastro."
      />

      <Dialog open={!!carteirinhaModal} onOpenChange={() => setCarteirinhaModal(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Carteirinha de Estudante</DialogTitle>
          </DialogHeader>
          {carteirinhaModal && (
            <img
              src={carteirinhaModal}
              alt="Carteirinha de estudante"
              className="w-full rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
