import { useState, useEffect } from "react";

/**
 * Centralized date-based rules for pricing and display.
 * All dates use America/Fortaleza timezone (UTC-3).
 */

function nowInFortaleza(): Date {
  // Get current time in America/Fortaleza
  const now = new Date();
  const str = now.toLocaleString("en-US", { timeZone: "America/Fortaleza" });
  return new Date(str);
}

export interface EventDateRules {
  /** true from 16/04/2026 00:00 (Fortaleza) */
  isPriceUpdated: boolean;
  /** true from 17/04/2026 00:00 (Fortaleza) */
  showOnsiteNotice: boolean;
  /** Unified price when isPriceUpdated is true */
  unifiedPrice: number;
}

const UNIFIED_PRICE = 199.97;
const PRICE_CHANGE_DATE = new Date("2026-04-16T03:00:00Z"); // 00:00 Fortaleza = 03:00 UTC
const ONSITE_NOTICE_DATE = new Date("2026-04-17T03:00:00Z"); // 00:00 Fortaleza = 03:00 UTC

export function useEventDateRules(): EventDateRules {
  const [rules, setRules] = useState<EventDateRules>(() => compute());

  useEffect(() => {
    // Re-check every 30 seconds to catch midnight transitions
    const id = setInterval(() => setRules(compute()), 30_000);
    return () => clearInterval(id);
  }, []);

  return rules;
}

function compute(): EventDateRules {
  // SIMULAÇÃO: Data de 17/04/2026 para teste
  // const now = new Date();
  const simulatedDate = new Date("2026-04-17T10:00:00Z"); // 17/04/2026 07:00 Fortaleza
  
  return {
    isPriceUpdated: simulatedDate >= PRICE_CHANGE_DATE,
    showOnsiteNotice: simulatedDate >= ONSITE_NOTICE_DATE,
    unifiedPrice: UNIFIED_PRICE,
  };
}
