import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardList, Clock, MessageCircle, RefreshCw, Search, ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EDITION_III_ID } from "@/config/editions";
import { StatsCard } from "@/components/admin/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type Etapa = "pre" | "pendente" | "pago";
type Pessoa = { email: string; nome: string; whatsapp: string; etapa: Etapa; data: string; valor?: number; ingresso?: string; pre: boolean };
type Acomp = { email: string; status: string; anotacao: string | null };

const PERIODOS = [["hoje", "Hoje"], ["7", "7 dias"], ["30", "30 dias"], ["total", "Total"]] as const;
const STATUS: Record<string, string> = { novo: "Novo", contatado: "Contatado", interessado: "Interessado", sem_resposta: "Sem resposta", nao_vai: "Não vai comprar" };
const ETAPA_LABEL: Record<Etapa, string> = { pre: "Pré-inscrito sem compra", pendente: "Pagamento pendente", pago: "Pago" };

const norm = (e: string | null) => (e ?? "").trim().toLowerCase();
const desde = (p: string) => {
  if (p === "total") return 0;
  const d = new Date(); d.setHours(0, 0, 0, 0);
  if (p !== "hoje") d.setDate(d.getDate() - Number(p) + 1);
  return d.getTime();
};
const waLink = (p: Pessoa) => {
  const n = p.whatsapp.replace(/\D/g, "");
  const tel = n.startsWith("55") ? n : `55${n}`;
  const msg = p.etapa === "pendente"
    ? `Olá, ${p.nome.split(" ")[0]}! Vimos que sua inscrição no III Simpósio Piauiense de TEA & TDAH ainda está com pagamento pendente. Posso te ajudar a concluir?`
    : `Olá, ${p.nome.split(" ")[0]}! As inscrições do III Simpósio Piauiense de TEA & TDAH estão abertas: https://simposio-piteaetdah.com.br`;
  return `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`;
};

export default function Vendas() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [acomp, setAcomp] = useState<Record<string, Acomp>>({});
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState("total");
  const [aba, setAba] = useState<"pendente" | "pre">("pendente");
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pre, ins, ac] = await Promise.all([
        supabase.from("prelaunch_interessados").select("primeiro_nome,email,whatsapp,created_at").eq("edition_id", EDITION_III_ID).range(0, 4999),
        supabase.from("inscritos").select("nome,email,whatsapp,created_at,status_pagamento,valor,tipo_ingresso").eq("edition_id", EDITION_III_ID).range(0, 4999),
        supabase.from("crm_acompanhamentos").select("email,status,anotacao").eq("edition_id", EDITION_III_ID).range(0, 4999),
      ]);
      if (pre.error || ins.error || ac.error) throw pre.error || ins.error || ac.error;
      const map = new Map<string, Pessoa>();
      const preEmails = new Set<string>();
      for (const r of pre.data ?? []) {
        const e = norm(r.email); if (!e) continue; preEmails.add(e);
        map.set(e, { email: e, nome: r.primeiro_nome, whatsapp: r.whatsapp ?? "", etapa: "pre", data: r.created_at, pre: true });
      }
      for (const r of ins.data ?? []) {
        const e = norm(r.email); if (!e || r.status_pagamento === "cancelado") continue;
        const etapa: Etapa = r.status_pagamento === "aprovado" ? "pago" : "pendente";
        const atual = map.get(e);
        if (atual && atual.etapa === "pago") continue;
        if (atual && atual.etapa === "pendente" && etapa === "pendente") continue;
        map.set(e, { email: e, nome: r.nome, whatsapp: r.whatsapp, etapa, data: r.created_at, valor: Number(r.valor), ingresso: r.tipo_ingresso === "estudante" ? "Estudante" : "Geral", pre: preEmails.has(e) });
      }
      setPessoas([...map.values()]);
      setAcomp(Object.fromEntries((ac.data ?? []).map((a) => [a.email, a])));
    } catch {
      toast.error("Não foi possível carregar as vendas.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const noPeriodo = useMemo(() => { const t = desde(periodo); return pessoas.filter((p) => new Date(p.data).getTime() >= t); }, [pessoas, periodo]);
  const funil = useMemo(() => {
    const pre = noPeriodo.filter((p) => p.pre).length;
    const iniciou = noPeriodo.filter((p) => p.etapa !== "pre").length;
    const pend = noPeriodo.filter((p) => p.etapa === "pendente").length;
    const pagos = noPeriodo.filter((p) => p.etapa === "pago");
    return { pre, iniciou, pend, pagos: pagos.length, receita: pagos.reduce((s, p) => s + (p.valor ?? 0), 0) };
  }, [noPeriodo]);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return noPeriodo
      .filter((p) => p.etapa === aba)
      .filter((p) => filtroStatus === "todos" || (acomp[p.email]?.status ?? "novo") === filtroStatus)
      .filter((p) => !q || p.nome.toLowerCase().includes(q) || p.email.includes(q) || p.whatsapp.includes(q))
      .sort((a, b) => b.data.localeCompare(a.data));
  }, [noPeriodo, aba, busca, filtroStatus, acomp]);

  const salvar = async (email: string, patch: Partial<Acomp>) => {
    const atual = acomp[email] ?? { email, status: "novo", anotacao: null };
    const novo = { ...atual, ...patch };
    setAcomp((s) => ({ ...s, [email]: novo }));
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("crm_acompanhamentos").upsert(
      { edition_id: EDITION_III_ID, email, status: novo.status, anotacao: novo.anotacao, atualizado_por: u.user?.id ?? null },
      { onConflict: "edition_id,email" });
    if (error) { setAcomp((s) => ({ ...s, [email]: atual })); toast.error("Não foi possível salvar."); }
    else toast.success("Acompanhamento salvo.");
  };

  const taxa = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");
  const money = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-bold">Vendas (CRM)</h2><p className="text-sm text-muted-foreground">Funil da III edição e recuperação de quem ainda não pagou</p></div>
        <div className="flex flex-wrap gap-2">
          {PERIODOS.map(([v, l]) => <Button key={v} size="sm" variant={periodo === v ? "default" : "outline"} onClick={() => setPeriodo(v)}>{l}</Button>)}
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}><RefreshCw className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`} />Atualizar</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatsCard title="Pré-inscritos" value={funil.pre} icon={ClipboardList} loading={loading} />
        <StatsCard title="Iniciaram inscrição" value={funil.iniciou} icon={ShoppingCart} loading={loading} />
        <StatsCard title="Pagamento pendente" value={funil.pend} icon={Clock} variant="warning" loading={loading} />
        <StatsCard title={`Pagos · ${money(funil.receita)}`} value={funil.pagos} icon={CheckCircle2} variant="success" loading={loading} />
      </div>
      <p className="text-sm text-muted-foreground">Conversão de quem iniciou para pago: <strong className="text-foreground">{taxa(funil.pagos, funil.iniciou)}</strong></p>

      <div className="rounded-lg border bg-card p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={aba === "pendente" ? "default" : "outline"} onClick={() => setAba("pendente")}>Pagamento pendente ({noPeriodo.filter((p) => p.etapa === "pendente").length})</Button>
          <Button size="sm" variant={aba === "pre" ? "default" : "outline"} onClick={() => setAba("pre")}>Pré-inscritos sem compra ({noPeriodo.filter((p) => p.etapa === "pre").length})</Button>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Buscar por nome, e-mail ou WhatsApp" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>
          <Select value={filtroStatus} onValueChange={setFiltroStatus}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent position="popper"><SelectItem value="todos">Todos os status</SelectItem>{Object.entries(STATUS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {loading ? <p className="py-8 text-center text-sm text-muted-foreground">Carregando…</p>
          : lista.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Ninguém nesta lista para o período e filtros escolhidos.</p>
          : <div className="grid gap-3 md:grid-cols-2">{lista.map((p) => {
              const a = acomp[p.email];
              return (
                <div key={p.email} className="rounded-md border p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0"><p className="font-medium truncate">{p.nome}</p><p className="text-xs text-muted-foreground truncate">{p.email} · {p.whatsapp || "sem WhatsApp"}</p>
                      <p className="text-xs text-muted-foreground">{ETAPA_LABEL[p.etapa]}{p.ingresso ? ` · ${p.ingresso} ${money(p.valor ?? 0)}` : ""} · {new Date(p.data).toLocaleDateString("pt-BR")}</p></div>
                    {p.whatsapp && <Button size="sm" variant="outline" asChild><a href={waLink(p)} target="_blank" rel="noopener noreferrer" aria-label={`Chamar ${p.nome} no WhatsApp`}><MessageCircle className="size-4" /></a></Button>}
                  </div>
                  <Select value={a?.status ?? "novo"} onValueChange={(v) => void salvar(p.email, { status: v })}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent position="popper">{Object.entries(STATUS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                  <Textarea rows={2} maxLength={1000} placeholder="Anotação (sai do campo para salvar)" defaultValue={a?.anotacao ?? ""}
                    onBlur={(e) => { const v = e.target.value.trim() || null; if (v !== (a?.anotacao ?? null)) void salvar(p.email, { anotacao: v }); }} />
                </div>);
            })}</div>}
      </div>
    </div>
  );
}
