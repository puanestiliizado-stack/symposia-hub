import { useEffect, useState } from "react";

// Must match FLASH_OFFER_ACTIVE in create-inscricao (server is the source of truth)
export const FLASH_OFFER_ENABLED = false;
const STORAGE_KEY = "flash_offer_started_at";
const DURATION_MS = 24 * 60 * 60 * 1000; // 24h
export const FLASH_OFFER_PRICE = 127.90;
export const FLASH_OFFER_COUPONS = {
  estudante: "OFERTA127E",
  vip: "OFERTA127V",
} as const;

interface FlashOfferState {
  active: boolean;
  endsAt: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

function getOrCreateStart(): number {
  if (typeof window === "undefined") return Date.now();
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const ts = parseInt(stored, 10);
    if (!isNaN(ts) && Date.now() - ts < DURATION_MS) return ts;
  }
  const now = Date.now();
  localStorage.setItem(STORAGE_KEY, String(now));
  return now;
}

export function useFlashOffer(): FlashOfferState {
  const [state, setState] = useState<FlashOfferState>(() => {
    const start = getOrCreateStart();
    const endsAt = start + DURATION_MS;
    const totalMs = Math.max(0, endsAt - Date.now());
    return {
      active: FLASH_OFFER_ENABLED && totalMs > 0,
      endsAt,
      hours: Math.floor(totalMs / 3600000),
      minutes: Math.floor((totalMs % 3600000) / 60000),
      seconds: Math.floor((totalMs % 60000) / 1000),
      totalMs,
    };
  });

  useEffect(() => {
    const tick = () => {
      const totalMs = Math.max(0, state.endsAt - Date.now());
      setState({
        active: FLASH_OFFER_ENABLED && totalMs > 0,
        endsAt: state.endsAt,
        hours: Math.floor(totalMs / 3600000),
        minutes: Math.floor((totalMs % 3600000) / 60000),
        seconds: Math.floor((totalMs % 60000) / 1000),
        totalMs,
      });
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [state.endsAt]);

  return state;
}
