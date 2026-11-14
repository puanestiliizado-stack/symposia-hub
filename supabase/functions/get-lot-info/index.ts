import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// III edition pricing - must match create-inscricao
const EDITION_III_ID = "00000000-0000-0000-0000-000000000003";
const TOTAL_CAPACITY = 440;
const VIP_PRICE = 299.99;
const ESTUDANTE_PRICE = 149.99;

function getLotInfo(totalSold: number) {
  return {
    lot: 1,
    vipPrice: VIP_PRICE,
    estudantePrice: ESTUDANTE_PRICE,
    totalSold,
    totalCapacity: TOTAL_CAPACITY,
    remainingInLot: Math.max(0, TOTAL_CAPACITY - totalSold),
    soldOut: totalSold >= TOTAL_CAPACITY,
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
      .eq("edition_id", EDITION_III_ID)
      .eq("status_pagamento", "aprovado");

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
