import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface LotInfo {
  lot: number;
  vipPrice: number;
  estudantePrice: number;
  totalSold: number;
  totalCapacity: number;
  remainingInLot: number;
  soldOut: boolean;
}

/** Single source of truth for PIX discount (frontend display) */
export const PIX_DISCOUNT_PERCENT = 10;

const DEFAULT_LOT_INFO: LotInfo = {
  lot: 1,
  vipPrice: 299.99,
  estudantePrice: 199.99,
  totalSold: 0,
  totalCapacity: 440,
  remainingInLot: 100,
  soldOut: false,
};

export function useLotInfo() {
  const [lotInfo, setLotInfo] = useState<LotInfo>(DEFAULT_LOT_INFO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLotInfo = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("get-lot-info");
        if (!error && data && !data.error) {
          setLotInfo(data);
        }
      } catch (e) {
        console.error("Failed to fetch lot info:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchLotInfo();
  }, []);

  return { lotInfo, loading };
}
