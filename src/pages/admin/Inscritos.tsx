import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { PERFIL_LABELS, TICKET_TYPES } from "@/lib/constants";

export default function Inscritos() {
  const [inscritos, setInscritos] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("inscritos").select("*").order("created_at", { ascending: false });
      setInscritos(data || []);
    };
    fetch();
  }, []);

  const exportCSV = () => {
    const headers = ["Nome", "Email", "WhatsApp", "Perfil", "Ingresso", "Valor", "Status", "Data"];
    const rows = inscritos.map((i) => [
      i.nome, i.email, i.whatsapp,
      PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS],
      TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name,
      i.valor, i.status_pagamento,
      new Date(i.created_at).toLocaleDateString("pt-BR"),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inscritos.csv";
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Inscritos</h2>
        <Button onClick={exportCSV}><Download className="w-4 h-4 mr-2" />Exportar CSV</Button>
      </div>
      <div className="bg-card rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>WhatsApp</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Ingresso</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {inscritos.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-medium">{i.nome}</TableCell>
                <TableCell>{i.email}</TableCell>
                <TableCell>{i.whatsapp}</TableCell>
                <TableCell>{PERFIL_LABELS[i.perfil as keyof typeof PERFIL_LABELS]}</TableCell>
                <TableCell>{TICKET_TYPES[i.tipo_ingresso as keyof typeof TICKET_TYPES]?.name}</TableCell>
                <TableCell>
                  <Badge variant={i.status_pagamento === "aprovado" ? "default" : "secondary"}>
                    {i.status_pagamento}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(i.created_at).toLocaleDateString("pt-BR")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}