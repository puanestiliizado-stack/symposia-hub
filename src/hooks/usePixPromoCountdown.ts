import { useState, useEffect } from "react";

/** Returns time left until next Sunday 23:59:59 local time */
export function usePixPromoCountdown() {
  const getEndOfWeek = () => {
    const now = new Date();
    const daysUntilSunday = (7 - now.getDay()) % 7 || 7; // if Sunday, show 7 days
    const end = new Date(now);
    end.setDate(now.getDate() + daysUntilSunday);
    end.setHours(23, 59, 59, 999);
    return end;
  };

  const calc = () => {
    const diff = getEndOfWeek().getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff / 3600000) % 24),
      minutes: Math.floor((diff / 60000) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  };

  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc), 1000);
    return () => clearInterval(id);
  }, []);

  const format = (n: number) => n.toString().padStart(2, "0");
  const label = `${format(t.days)}d ${format(t.hours)}h ${format(t.minutes)}m ${format(t.seconds)}s`;

  return { ...t, label };
}
