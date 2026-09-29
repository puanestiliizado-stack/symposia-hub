import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Lightbulb, CalendarPlus, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { StatsCard } from "@/components/admin/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EDITION_III_ID } from "@/config/editions";

const todayStart = () => {
  const d = new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" });
  return `${d}T00:00:00-03:00`;
};

export default function EdicaoIII() {
  const [loading, setLoading] = useState(true);
  const [s, setS] = useState({ pre: 0, hoje: 0, sug: 0, inscritos: 0 });

  useEffect(() => {
    (async () => {
      try {
        const [a, b, c, d] = await Promise.all([
          supabase.from("prelaunch_interessados").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_III_ID),
          supabase.from("prelaunch_interessados").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_III_ID).gte("created_at", todayStart()),
          supabase.from("prelaunch_sugestoes").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_III_ID),
          supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_III_ID),
        ]);
        setS({ pre: a.count ?? 0, hoje: b.count ?? 0, sug: c.count ?? 0, inscritos: d.count ?? 0 });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Edição ativa</p>
        <h1 className="text-2xl font-bold text-foreground">III Simpósio Piauiense de TEA e TDAH</h1>
        <p className="text-sm text-muted-foreground">Indicadores exclusivos da III edição. Nenhum número da II edição é somado aqui.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatsCard title="Pré-inscritos" value={s.pre} icon={ClipboardList} variant="primary" loading={loading} />
        <StatsCard title="Novos hoje" value={s.hoje} icon={CalendarPlus} loading={loading} />
        <StatsCard title="Sugestões de tema" value={s.sug} icon={Lightbulb} loading={loading} />
        <StatsCard title="Inscritos" value={s.inscritos} icon={Users} loading={loading} />
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Atalhos</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild><Link to="/admin/iii/pre-inscritos">Ver pré-inscritos</Link></Button>
          <Button asChild variant="outline"><Link to="/admin/iii/relatorios">Relatórios</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
