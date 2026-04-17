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

const UNIFIED_PRICE = 199.99;
// Unified pricing disabled — keeping original Geral (R$299,99) / Estudante (R$199,99).
const PRICE_CHANGE_DATE = new Date("2999-12-31T00:00:00Z");
const ONSITE_NOTICE_DATE = new Date("2999-12-31T00:00:00Z");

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
  const now = new Date();
  return {
    isPriceUpdated: now >= PRICE_CHANGE_DATE,
    showOnsiteNotice: now >= ONSITE_NOTICE_DATE,
    unifiedPrice: UNIFIED_PRICE,
  };
}
