import { useCallback, useEffect, useMemo, useState } from "react";
import { EDITION_III_ID } from "@/config/editions";
import { Download, Mail, MessageCircle, RefreshCw, Search, UserPlus, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { StatsCard } from "@/components/admin/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type PreInscrito = Tables<"prelaunch_interessados"> & { prelaunch_beneficio_ledger?: { posicao: number; desconto_percentual: number } | { posicao: number; desconto_percentual: number }[] | null; cupons?: { codigo: string; usos_atuais: number } | { codigo: string; usos_atuais: number }[] | null };
const benefitLabel = (r: PreInscrito) => { const raw = r.prelaunch_beneficio_ledger; const b = Array.isArray(raw) ? raw[0] : raw; if (!b) return "Sem benefício"; const rawC = r.cupons; const c = Array.isArray(rawC) ? rawC[0] : rawC; return `#${b.posicao} • ${Number(b.desconto_percentual)}%${c ? ` • cupom ${c.codigo}${c.usos_atuais > 0 ? " (usado)" : ""}` : ""}`; };
type CanalFilter = "todos" | "whatsapp" | "email";

const csvCell = (value: string | null) => `"${(value ?? "").replace(/"/g, '""')}"`;

export default function PreInscritos() {
  const [records, setRecords] = useState<PreInscrito[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState<CanalFilter>("todos");

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("prelaunch_interessados")
        .select("*, prelaunch_beneficio_ledger(posicao, desconto_percentual), cupons(codigo, usos_atuais)").eq("edition_id", EDITION_III_ID)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setRecords((data ?? []) as unknown as PreInscrito[]);
    } catch (error) {
      console.error("Erro ao carregar pré-inscritos:", error);
      toast.error("Não foi possível carregar os pré-inscritos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchRecords(); }, [fetchRecords]);

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    return records.filter((record) => {
      const matchesChannel = channel === "todos" || record.canal === channel;
      const contact = record.canal === "whatsapp" ? record.whatsapp : record.email;
      const matchesSearch = !term || [record.primeiro_nome, contact, record.cidade_uf]
        .some((value) => value?.toLocaleLowerCase("pt-BR").includes(term));
      return matchesChannel && matchesSearch;
    });
  }, [channel, records, search]);

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" });
  const totals = {
    total: records.length,
    whatsapp: records.filter((record) => record.canal === "whatsapp").length,
    email: records.filter((record) => record.canal === "email").length,
    today: records.filter((record) => new Date(record.created_at).toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" }) === today).length,
  };

  const exportCsv = () => {
    if (filtered.length === 0) {
      toast.error("Nenhum pré-inscrito para exportar.");
      return;
    }
    const headers = ["Primeiro nome", "Contato", "Canal", "Cidade/UF", "UTM Source", "UTM Campaign", "Data", "Benefício"];
    const rows = filtered.map((record) => [
      csvCell(record.primeiro_nome),
      csvCell(record.canal === "whatsapp" ? record.whatsapp : record.email),
      csvCell(record.canal === "whatsapp" ? "WhatsApp" : "E-mail"),
      csvCell(record.cidade_uf), csvCell(record.utm_source), csvCell(record.utm_campaign),
      csvCell(new Date(record.created_at).toLocaleString("pt-BR")), csvCell(benefitLabel(record)),
    ]);
    const blob = new Blob(["\ufeff" + [headers, ...rows].map((row) => row.join(";")).join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pre-inscritos_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exportado com sucesso.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-bold">Pré-inscritos</h2><p className="text-sm text-muted-foreground">Contatos interessados na abertura das inscrições</p></div>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => void fetchRecords()} disabled={loading}><RefreshCw className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`} />Atualizar</Button>
          <Button size="sm" className="flex-1 sm:flex-none" onClick={exportCsv}><Download className="mr-2 size-4" />Exportar CSV</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatsCard title="Total" value={totals.total} icon={Users} variant="primary" loading={loading} />
        <StatsCard title="WhatsApp" value={totals.whatsapp} icon={MessageCircle} loading={loading} />
        <StatsCard title="E-mail" value={totals.email} icon={Mail} loading={loading} />
        <StatsCard title="Cadastros hoje" value={totals.today} icon={UserPlus} variant="success" loading={loading} />
      </div>

      <div className="space-y-3 rounded-md border bg-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome, contato ou cidade..." className="pl-9" /></div>
          <div className="flex gap-2 overflow-x-auto" aria-label="Filtrar por canal">
            {([ ["todos", "Todos"], ["whatsapp", "WhatsApp"], ["email", "E-mail"] ] as const).map(([value, label]) => <Button key={value} size="sm" variant={channel === value ? "default" : "outline"} onClick={() => setChannel(value)}>{label}</Button>)}
          </div>
        </div>

        {loading ? <div className="py-12 text-center text-sm text-muted-foreground">Carregando pré-inscritos...</div> : filtered.length === 0 ? <div className="py-12 text-center"><p className="font-medium">Nenhum pré-inscrito encontrado</p><p className="mt-1 text-sm text-muted-foreground">Ajuste a busca ou o filtro para consultar outros registros.</p></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-sm">
              <thead><tr className="border-b text-left text-muted-foreground">{["Primeiro nome", "Contato", "Canal", "Cidade/UF", "UTM source", "UTM campaign", "Data", "Benefício"].map((label) => <th key={label} className="px-3 py-3 font-medium">{label}</th>)}</tr></thead>
              <tbody>{filtered.map((record) => { const contact = record.canal === "whatsapp" ? record.whatsapp : record.email; return <tr key={record.id} className="border-b last:border-0"><td className="px-3 py-3 font-medium">{record.primeiro_nome}</td><td className="px-3 py-3">{contact || "—"}</td><td className="px-3 py-3">{record.canal === "whatsapp" ? "WhatsApp" : "E-mail"}</td><td className="px-3 py-3">{record.cidade_uf || "—"}</td><td className="px-3 py-3">{record.utm_source || "—"}</td><td className="px-3 py-3">{record.utm_campaign || "—"}</td><td className="whitespace-nowrap px-3 py-3">{new Date(record.created_at).toLocaleString("pt-BR")}</td><td className="whitespace-nowrap px-3 py-3">{benefitLabel(record)}</td></tr>; })}</tbody>
            </table>
          </div>
        )}
        {!loading && filtered.length > 0 && <p className="text-xs text-muted-foreground">{filtered.length} registro{filtered.length === 1 ? "" : "s"} exibido{filtered.length === 1 ? "" : "s"}</p>}
      </div>
    </div>
  );
}