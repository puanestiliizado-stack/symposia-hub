import { useEffect, useState, useCallback } from "react";
import { EDITION_II_ID } from "@/config/editions";
import { supabase } from "@/integrations/supabase/client";

export interface DailyData {
  date: string;
  inscritos: number;
  leads: number;
}

export interface AdminStats {
  totalInscritos: number;
  totalAprovados: number;
  totalLeads: number;
  pendentes: number;
  cancelados: number;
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
    totalAprovados: 0,
    totalLeads: 0,
    pendentes: 0,
    cancelados: 0,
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
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

      const [
        allInscritosRes,
        aprovadosRes,
        pendentesRes,
        canceladosRes,
        leadsRes,
        pagamentosAprovadosRes,
        inscritosHojeRes,
        leadsHojeRes,
        inscritosDailyRes,
        leadsDailyRes,
      ] = await Promise.all([
        // Total inscritos (ALL statuses)
        supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID),
        // Aprovados
        supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID).eq("status_pagamento", "aprovado"),
        // Pendentes
        supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID).eq("status_pagamento", "pendente"),
        // Cancelados
        supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID).eq("status_pagamento", "cancelado"),
        // Leads
        supabase.from("leads").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID),
        // Revenue: sum only approved inscritos' values
        supabase.from("inscritos").select("valor").eq("edition_id", EDITION_II_ID).eq("status_pagamento", "aprovado"),
        // Inscrições hoje (all statuses)
        supabase.from("inscritos").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID).gte("created_at", today),
        // Leads hoje
        supabase.from("leads").select("*", { count: "exact", head: true }).eq("edition_id", EDITION_II_ID).gte("created_at", today),
        // Daily evolution (all inscritos)
        supabase.from("inscritos").select("created_at").eq("edition_id", EDITION_II_ID).gte("created_at", thirtyDaysAgoStr),
        // Daily leads
        supabase.from("leads").select("created_at").eq("edition_id", EDITION_II_ID).gte("created_at", thirtyDaysAgoStr),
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
        pagamentosAprovadosRes.data?.reduce((sum, p) => sum + Number(p.valor), 0) || 0;
      const totalAprovados = aprovadosRes.count || 0;

      setStats({
        totalInscritos: allInscritosRes.count || 0,
        totalAprovados,
        totalLeads: leadsRes.count || 0,
        pendentes: pendentesRes.count || 0,
        cancelados: canceladosRes.count || 0,
        vagasRestantes: TOTAL_VAGAS - totalAprovados,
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
