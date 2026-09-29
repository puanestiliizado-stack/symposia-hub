import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw, Search, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { EDITION_III_ID } from "@/config/editions";
import { SUGGESTION_CATEGORIES } from "@/config/prelaunch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type Sugestao = Tables<"prelaunch_sugestoes">;
const STATUS: Record<string, string> = { nova: "Nova", em_analise: "Em análise", considerada: "Considerada", arquivada: "Arquivada" };
const catLabel = (c: string) => (SUGGESTION_CATEGORIES as Record<string, string>)[c] ?? c;
const csvCell = (v: string | null) => `"${(v ?? "").replace(/"/g, '""')}"`;

export default function SugestoesIII() {
  const [rows, setRows] = useState<Sugestao[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("todas");
  const [status, setStatus] = useState("todos");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("prelaunch_sugestoes").select("*").eq("edition_id", EDITION_III_ID).order("created_at", { ascending: false });
      if (error) throw error;
      setRows(data ?? []);
    } catch {
      toast.error("Não foi possível carregar as sugestões.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("pt-BR");
    return rows.filter((r) => (cat === "todas" || r.categoria === cat) && (status === "todos" || r.status === status)
      && (!q || `${r.sugestao} ${r.nome ?? ""}`.toLocaleLowerCase("pt-BR").includes(q)));
  }, [rows, search, cat, status]);

  const updateStatus = async (id: string, value: string) => {
    const { error } = await supabase.from("prelaunch_sugestoes").update({ status: value }).eq("id", id);
    if (error) return toast.error("Não foi possível atualizar o status.");
    setRows((p) => p.map((r) => (r.id === id ? { ...r, status: value } : r)));
    toast.success("Status atualizado.");
  };

  const remove = async (id: string) => {
    if (!window.confirm("Excluir esta sugestão definitivamente?")) return;
    const { error } = await supabase.from("prelaunch_sugestoes").delete().eq("id", id);
    if (error) return toast.error("Não foi possível excluir.");
    setRows((p) => p.filter((r) => r.id !== id));
    toast.success("Sugestão excluída.");
  };

  const exportCsv = () => {
    const lines = ["Data;Categoria;Sugestão;Nome;Status", ...filtered.map((r) => [new Date(r.created_at).toLocaleString("pt-BR"), catLabel(r.categoria), r.sugestao, r.nome, STATUS[r.status] ?? r.status].map(csvCell).join(";"))];
    const blob = new Blob(["\ufeff" + lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sugestoes-iii_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sugestões · III Simpósio</h1>
          <p className="text-sm text-muted-foreground">Temas e ideias enviados pelo site. Visível apenas para administradores.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}><RefreshCw className="mr-2 h-4 w-4" />Atualizar</Button>
          <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}><Download className="mr-2 h-4 w-4" />Exportar CSV</Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_220px_180px]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Buscar na sugestão ou nome" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <Select value={cat} onValueChange={setCat}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent position="popper"><SelectItem value="todas">Todas as categorias</SelectItem>{Object.entries(SUGGESTION_CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
        <Select value={status} onValueChange={setStatus}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent position="popper"><SelectItem value="todos">Todos os status</SelectItem>{Object.entries(STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Carregando…</p> : filtered.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">Nenhuma sugestão encontrada com esses filtros.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <Card key={r.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">{catLabel(r.categoria)}</span>
                  <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("pt-BR")}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm text-foreground">{r.sugestao}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">{r.nome ? `Enviado por ${r.nome}` : "Envio sem nome"}</span>
                  <div className="flex items-center gap-2">
                    <Select value={r.status} onValueChange={(v) => updateStatus(r.id, v)}><SelectTrigger className="h-9 w-40"><SelectValue /></SelectTrigger><SelectContent position="popper">{Object.entries(STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent></Select>
                    <Button variant="ghost" size="icon" aria-label="Excluir sugestão" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
