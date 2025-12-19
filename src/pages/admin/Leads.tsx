import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { PERFIL_LABELS } from "@/lib/constants";

export default function Leads() {
  const [leads, setLeads] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
      setLeads(data || []);
    };
    fetch();
  }, []);

  const exportCSV = () => {
    const headers = ["Nome", "WhatsApp", "Perfil", "Status", "Data"];
    const rows = leads.map((l) => [
      l.nome, l.whatsapp,
      PERFIL_LABELS[l.perfil as keyof typeof PERFIL_LABELS],
      l.status,
      new Date(l.created_at).toLocaleDateString("pt-BR"),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads.csv";
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Leads</h2>
        <Button onClick={exportCSV}><Download className="w-4 h-4 mr-2" />Exportar CSV</Button>
      </div>
      <div className="bg-card rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>WhatsApp</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="font-medium">{l.nome}</TableCell>
                <TableCell>{l.whatsapp}</TableCell>
                <TableCell>{PERFIL_LABELS[l.perfil as keyof typeof PERFIL_LABELS]}</TableCell>
                <TableCell>
                  <Badge variant={l.status === "convertido" ? "default" : "secondary"}>
                    {l.status}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(l.created_at).toLocaleDateString("pt-BR")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}