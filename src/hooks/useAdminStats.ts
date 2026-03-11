import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface DailyData {
  date: string;
  inscritos: number;
  leads: number;
}

export interface AdminStats {
  totalInscritos: number;
  totalLeads: number;
  pendentes: number;
  vagasRestantes: number;
  valorArrecadado: number;
  inscricoesHoje: number;
  leadsHoje: number;
  dailyEvolution: DailyData[];
}

interface UseAdminStatsReturn {
  stats: AdminStats;
  loading: boolean;
  refetch: () => Promise<void>;
}

// Total de vagas = soma dos 5 lotes (100 + 100 + 100 + 80 + 60)
const TOTAL_VAGAS = 440;

export function useAdminStats(): UseAdminStatsReturn {
  const [stats, setStats] = useState<AdminStats>({
    totalInscritos: 0,
    totalLeads: 0,
    pendentes: 0,
    vagasRestantes: TOTAL_VAGAS,
    valorArrecadado: 0,
    inscricoesHoje: 0,
    leadsHoje: 0,
    dailyEvolution: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const today = new Date().toISOString().split("T")[0];

      // Get last 30 days date
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

      const [inscritosRes, leadsRes, pagamentosRes, inscritosHojeRes, leadsHojeRes, inscritosDailyRes, leadsDailyRes, pendentesRes] =
        await Promise.all([
          supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("status_pagamento", "aprovado"),
          supabase.from("leads").select("*", { count: "exact", head: true }),
          supabase.from("pagamentos").select("valor").eq("status", "aprovado"),
          supabase
            .from("inscritos")
            .select("*", { count: "exact", head: true })
            .eq("status_pagamento", "aprovado")
            .gte("created_at", today),
          supabase
            .from("leads")
            .select("*", { count: "exact", head: true })
            .gte("created_at", today),
          supabase
            .from("inscritos")
            .select("created_at")
            .eq("status_pagamento", "aprovado")
            .gte("created_at", thirtyDaysAgoStr),
          supabase
            .from("leads")
            .select("created_at")
            .gte("created_at", thirtyDaysAgoStr),
          supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("status_pagamento", "pendente"),
        ]);

      // Build daily evolution map
      const dailyMap: Record<string, { inscritos: number; leads: number }> = {};
      for (let i = 0; i <= 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (30 - i));
        const key = d.toISOString().split("T")[0];
        dailyMap[key] = { inscritos: 0, leads: 0 };
      }
      inscritosDailyRes.data?.forEach((r) => {
        const key = r.created_at.split("T")[0];
        if (dailyMap[key]) dailyMap[key].inscritos++;
      });
      leadsDailyRes.data?.forEach((r) => {
        const key = r.created_at.split("T")[0];
        if (dailyMap[key]) dailyMap[key].leads++;
      });
      const dailyEvolution: DailyData[] = Object.entries(dailyMap).map(([date, v]) => ({
        date,
        inscritos: v.inscritos,
        leads: v.leads,
      }));

      const valorTotal =
        pagamentosRes.data?.reduce((sum, p) => sum + Number(p.valor), 0) || 0;
      const totalInscritos = inscritosRes.count || 0;

      setStats({
        totalInscritos,
        totalLeads: leadsRes.count || 0,
        pendentes: pendentesRes.count || 0,
        vagasRestantes: TOTAL_VAGAS - totalInscritos,
        valorArrecadado: valorTotal,
        inscricoesHoje: inscritosHojeRes.count || 0,
        leadsHoje: leadsHojeRes.count || 0,
        dailyEvolution,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    // Realtime: atualiza stats quando inscritos, leads ou pagamentos mudam
    const channel = supabase
      .channel("admin-stats-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "inscritos" }, () => fetchStats())
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchStats())
      .on("postgres_changes", { event: "*", schema: "public", table: "pagamentos" }, () => fetchStats())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStats]);

  return { stats, loading, refetch: fetchStats };
}
