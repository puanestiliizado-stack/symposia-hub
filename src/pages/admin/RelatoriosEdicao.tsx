import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EDITION_II_ID, EDITION_III_ID } from "@/config/editions";

type Row = [string, number];

const count = (values: (string | null)[]): Row[] => {
  const m = new Map<string, number>();
  values.forEach((v) => m.set(v?.trim() || "Não informado", (m.get(v?.trim() || "Não informado") ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

const LABELS: Record<string, string> = { aprovado: "Aprovado", pendente: "Pendente", cancelado: "Cancelado", whatsapp: "WhatsApp", email: "E-mail" };

export default function RelatoriosEdicao({ edicao }: { edicao: "ii" | "iii" }) {
  const [sections, setSections] = useState<{ title: string; rows: Row[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    setLoading(true);
    (async () => {
      try {
        if (edicao === "iii") {
          const { data, error } = await supabase.from("prelaunch_interessados").select("canal, cidade_uf, utm_source").eq("edition_id", EDITION_III_ID);
          if (error) throw error;
          const d = data ?? [];
          setSections([
            { title: "Pré-inscritos por canal", rows: count(d.map((r) => r.canal)) },
            { title: "Pré-inscritos por cidade/UF", rows: count(d.map((r) => r.cidade_uf)) },
            { title: "Pré-inscritos por origem (utm_source)", rows: count(d.map((r) => r.utm_source)) },
          ]);
        } else {
          const { data, error } = await supabase.from("inscritos").select("status_pagamento, perfil, tipo_ingresso").eq("edition_id", EDITION_II_ID);
          if (error) throw error;
          const d = data ?? [];
          setSections([
            { title: "Inscritos por status de pagamento", rows: count(d.map((r) => r.status_pagamento)) },
            { title: "Inscritos por perfil", rows: count(d.map((r) => r.perfil)) },
            { title: "Inscritos por tipo de ingresso", rows: count(d.map((r) => r.tipo_ingresso)) },
          ]);
        }
        setErro(false);
      } catch (e) {
        console.error(e);
        setErro(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [edicao]);

  const exportCsv = () => {
    const lines = ["Relatório;Item;Quantidade", ...sections.flatMap((s) => s.rows.map(([k, v]) => `"${s.title}";"${(LABELS[k] ?? k).replace(/"/g, '""')}";${v}`))];
    const blob = new Blob(["\ufeff" + lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `relatorio-${edicao}-simposio_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Relatórios · {edicao === "iii" ? "III Simpósio" : "II Simpósio (Histórico)"}</h1>
          <p className="text-sm text-muted-foreground">Totais calculados somente com os registros desta edição.</p>
        </div>
        <Button onClick={exportCsv} disabled={loading || sections.length === 0} variant="outline"><Download className="mr-2 h-4 w-4" />Exportar CSV</Button>
      </div>
      {erro && <p className="text-sm text-destructive">Não foi possível carregar o relatório. Tente novamente.</p>}
      {loading ? <p className="text-sm text-muted-foreground">Carregando…</p> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((s) => (
            <Card key={s.title}>
              <CardHeader><CardTitle className="text-base">{s.title}</CardTitle></CardHeader>
              <CardContent>
                {s.rows.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum registro ainda.</p> : (
                  <ul className="space-y-2 text-sm">
                    {s.rows.map(([k, v]) => (
                      <li key={k} className="flex justify-between gap-2 border-b border-border pb-1 last:border-0">
                        <span className="text-foreground">{LABELS[k] ?? k}</span><span className="font-semibold text-foreground">{v}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
