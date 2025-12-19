import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function Pagamentos() {
  const [pagamentos, setPagamentos] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("pagamentos")
        .select("*, inscritos(nome, email)")
        .order("created_at", { ascending: false });
      setPagamentos(data || []);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Pagamentos</h2>
      <div className="bg-card rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Inscrito</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Método</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Referência</TableHead>
              <TableHead>Data</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagamentos.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.inscritos?.nome}</TableCell>
                <TableCell>R$ {Number(p.valor).toFixed(2)}</TableCell>
                <TableCell className="capitalize">{p.metodo}</TableCell>
                <TableCell>
                  <Badge variant={p.status === "aprovado" ? "default" : "secondary"}>
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">{p.referencia_externa}</TableCell>
                <TableCell>{new Date(p.created_at).toLocaleDateString("pt-BR")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}