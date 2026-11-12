import { useCallback, useEffect, useMemo, useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { MousePointerClick, Percent, RefreshCw, Target, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { StatsCard } from "@/components/admin/StatsCard";
import { Button } from "@/components/ui/button";

type Campaign = { id: string; name: string; status: string; objective: string; spend: number; impressions: number; clicks: number; cpc: number | null; conversions: number; conversionRate: number | null };
type Report = { account: { name: string; currency: string }; campaigns: Campaign[] };
const PRESETS = [["last_7d", "7 dias"], ["last_30d", "30 dias"], ["last_90d", "90 dias"], ["maximum", "Todo o período"]] as const;
const STATUS: Record<string, string> = { ACTIVE: "Ativa", PAUSED: "Pausada", ARCHIVED: "Arquivada", DELETED: "Excluída", CAMPAIGN_PAUSED: "Pausada", IN_PROCESS: "Em análise", WITH_ISSUES: "Com problemas" };

export default function Anuncios() {
  const [preset, setPreset] = useState<string>("last_30d");
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data: res, error: err } = await supabase.functions.invoke("meta-ads-report", { body: { preset } });
      if (err) {
        let msg = err.message;
        if (err instanceof FunctionsHttpError) { try { msg = (await err.context.json()).error ?? msg; } catch { /* ignore */ } }
        throw new Error(msg);
      }
      setData(res as Report);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar os dados da Meta.");
    } finally { setLoading(false); }
  }, [preset]);

  useEffect(() => { void load(); }, [load]);

  const money = (v: number | null) => v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: data?.account.currency || "BRL" });
  const pct = (v: number | null) => v == null ? "—" : `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
  const totals = useMemo(() => {
    const c = data?.campaigns ?? [];
    const spend = c.reduce((s, x) => s + x.spend, 0), clicks = c.reduce((s, x) => s + x.clicks, 0), conv = c.reduce((s, x) => s + x.conversions, 0);
    return { spend, clicks, cpc: clicks ? spend / clicks : null, rate: clicks ? conv / clicks : null };
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-bold">Anúncios</h2><p className="text-sm text-muted-foreground">Campanhas da Meta (Facebook e Instagram){data ? ` · ${data.account.name}` : ""}</p></div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(([v, l]) => <Button key={v} size="sm" variant={preset === v ? "default" : "outline"} onClick={() => setPreset(v)} disabled={loading}>{l}</Button>)}
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}><RefreshCw className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`} />Atualizar</Button>
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-6 text-center"><p className="font-medium">Não foi possível carregar os anúncios</p><p className="mt-1 text-sm text-muted-foreground">{error}</p><Button size="sm" className="mt-4" onClick={() => void load()}>Tentar novamente</Button></div>
      ) : (<>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatsCard title="Investimento" value={money(totals.spend)} icon={Wallet} variant="primary" loading={loading} />
          <StatsCard title="Cliques no link" value={totals.clicks.toLocaleString("pt-BR")} icon={MousePointerClick} loading={loading} />
          <StatsCard title="Custo por clique" value={money(totals.cpc)} icon={Target} loading={loading} />
          <StatsCard title="Taxa de conversão" value={pct(totals.rate)} icon={Percent} variant="success" loading={loading} />
        </div>
        <div className="rounded-md border bg-card p-4">
          {loading ? <p className="py-12 text-center text-sm text-muted-foreground">Carregando campanhas...</p> : !data?.campaigns.length ? (
            <div className="py-12 text-center"><p className="font-medium">Nenhuma campanha encontrada</p><p className="mt-1 text-sm text-muted-foreground">Quando houver campanhas nesta conta da Meta, elas aparecerão aqui.</p></div>
          ) : (
            <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm">
              <thead><tr className="border-b text-left text-muted-foreground">{["Campanha", "Status", "Investimento", "Impressões", "Cliques", "Custo por clique", "Conversões", "Taxa de conversão"].map((h) => <th key={h} className="px-3 py-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>{data.campaigns.map((c) => <tr key={c.id} className="border-b last:border-0"><td className="px-3 py-3 font-medium">{c.name}</td><td className="px-3 py-3">{STATUS[c.status] ?? c.status}</td><td className="px-3 py-3">{money(c.spend)}</td><td className="px-3 py-3">{c.impressions.toLocaleString("pt-BR")}</td><td className="px-3 py-3">{c.clicks.toLocaleString("pt-BR")}</td><td className="px-3 py-3">{money(c.cpc)}</td><td className="px-3 py-3">{c.conversions.toLocaleString("pt-BR")}</td><td className="px-3 py-3">{pct(c.conversionRate)}</td></tr>)}</tbody>
            </table></div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Conversões = cadastros, inscrições e compras registradas pela Meta. Taxa de conversão = conversões ÷ cliques no link. Os números seguem a atribuição da Meta e podem diferir dos cadastros do site.</p>
        </div>
      </>)}
    </div>
  );
}
