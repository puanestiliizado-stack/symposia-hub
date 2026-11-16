import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StatsCard } from "@/components/admin/StatsCard";
import { Card } from "@/components/ui/card";
import { UserCheck, Users, Clock } from "lucide-react";

type Painel = { pagos: number; presentes: number; por_tipo: Record<string, number>; ultimos: { nome: string; tipo: string; checked_at: string }[] };

export default function CheckinAoVivo() {
  const [data, setData] = useState<Painel | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("painel_checkin");
    if (error) setErro("Este painel é exclusivo do responsável pelo evento."); else { setErro(null); setData(data as Painel); }
  }, []);

  useEffect(() => {
    void load();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    (async () => {
      await supabase.realtime.setAuth();
      channel = supabase.channel("checkin-painel", { config: { private: true } })
        .on("broadcast", { event: "checkin" }, () => { void load(); }).subscribe();
    })();
    return () => { if (channel) void supabase.removeChannel(channel); };
  }, [load]);

  if (erro) return <p className="p-6 text-muted-foreground">{erro}</p>;
  if (!data) return <p className="p-6 text-muted-foreground">Carregando…</p>;
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Check-in ao vivo</h1><p className="text-sm text-muted-foreground">III Simpósio — atualiza sozinho a cada entrada.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard title="Presentes" value={data.presentes} icon={UserCheck} />
        <StatsCard title="Faltam entrar" value={Math.max(0, data.pagos - data.presentes)} icon={Clock} />
        <StatsCard title="Inscrições pagas" value={data.pagos} icon={Users} />
      </div>
      <Card className="p-4">
        <p className="font-medium mb-2">Por tipo de ingresso</p>
        {Object.keys(data.por_tipo).length === 0 ? <p className="text-sm text-muted-foreground">Ninguém entrou ainda.</p> :
          <div className="flex flex-wrap gap-4">{Object.entries(data.por_tipo).map(([t, n]) => <span key={t} className="capitalize">{t}: <b>{n}</b></span>)}</div>}
      </Card>
      <Card className="p-4">
        <p className="font-medium mb-2">Últimas entradas</p>
        {data.ultimos.length === 0 ? <p className="text-sm text-muted-foreground">As entradas aparecem aqui assim que a recepção ler o QR.</p> :
          <ul className="divide-y">{data.ultimos.map((u, i) => <li key={i} className="flex justify-between gap-2 py-2"><span className="truncate">{u.nome}</span><span className="text-sm text-muted-foreground shrink-0">{new Date(u.checked_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span></li>)}</ul>}
      </Card>
    </div>
  );
}
