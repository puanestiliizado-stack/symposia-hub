import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Lot configuration: thresholds are cumulative sold count
const LOT_THRESHOLDS = [100, 200, 300, 380, 440]; // cumulative: lot 1 ends at 100, lot 2 at 200, etc.
const VIP_BASE_PRICE = 249.90;
const VIP_INCREMENT = 49.90;

function getLotInfo(totalSold: number) {
  let currentLot = 1;
  for (let i = 0; i < LOT_THRESHOLDS.length; i++) {
    if (totalSold < LOT_THRESHOLDS[i]) {
      currentLot = i + 1;
      break;
    }
    if (i === LOT_THRESHOLDS.length - 1) {
      currentLot = LOT_THRESHOLDS.length; // last lot
    }
  }

  const vipPrice = VIP_BASE_PRICE + (currentLot - 1) * VIP_INCREMENT;
  const estudantePrice = Math.round(vipPrice * 0.5 * 100) / 100; // 50% of VIP

  const currentThreshold = LOT_THRESHOLDS[currentLot - 1] || LOT_THRESHOLDS[LOT_THRESHOLDS.length - 1];
  const previousThreshold = currentLot > 1 ? LOT_THRESHOLDS[currentLot - 2] : 0;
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

    // Count all inscriptions (not cancelled)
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
