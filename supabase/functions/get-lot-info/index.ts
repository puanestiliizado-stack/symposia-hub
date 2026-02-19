import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Lot configuration: 4 lots with cumulative thresholds
// Lot 1: 100 ingressos, Lot 2: 120, Lot 3: 130, Lot 4: 90 = total 440
const LOT_THRESHOLDS = [100, 220, 350, 440];
const VIP_PRICES = [249.90, 299.90, 349.90, 399.90];
const ESTUDANTE_PRICES = [124.95, 149.95, 174.95, 199.95];

function getLotInfo(totalSold: number) {
  let currentLot = 1;
  for (let i = 0; i < LOT_THRESHOLDS.length; i++) {
    if (totalSold < LOT_THRESHOLDS[i]) {
      currentLot = i + 1;
      break;
    }
    if (i === LOT_THRESHOLDS.length - 1) {
      currentLot = LOT_THRESHOLDS.length;
    }
  }

  const lotIndex = currentLot - 1;
  const vipPrice = VIP_PRICES[lotIndex];
  const estudantePrice = ESTUDANTE_PRICES[lotIndex];

  const currentThreshold = LOT_THRESHOLDS[lotIndex];
  const previousThreshold = currentLot > 1 ? LOT_THRESHOLDS[lotIndex - 1] : 0;
  const lotCapacity = currentThreshold - previousThreshold;
  const soldInCurrentLot = totalSold - previousThreshold;
  const remainingInLot = Math.max(0, lotCapacity - soldInCurrentLot);
  const soldOut = totalSold >= LOT_THRESHOLDS[LOT_THRESHOLDS.length - 1];

  return {
    lot: currentLot,
    vipPrice,
    estudantePrice,
    totalSold,
    totalCapacity: LOT_THRESHOLDS[LOT_THRESHOLDS.length - 1],
    remainingInLot,
    soldOut,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { count, error } = await supabase
      .from("inscritos")
      .select("id", { count: "exact", head: true })
      .neq("status_pagamento", "cancelado");

    if (error) {
      console.error("Error counting inscritos:", error);
      throw error;
    }

    const totalSold = count || 0;
    const lotInfo = getLotInfo(totalSold);

    return new Response(JSON.stringify(lotInfo), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Get lot info error:", error);
    return new Response(JSON.stringify({ error: "Erro ao obter informações de lote." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
