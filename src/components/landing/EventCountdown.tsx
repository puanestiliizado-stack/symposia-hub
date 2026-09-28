import { useEffect, useMemo, useState } from "react";

type RemainingTime = { days: number; hours: number; minutes: number; seconds: number };

function calculateRemaining(targetIso: string): RemainingTime | null {
  const target = new Date(targetIso).getTime();
  if (!Number.isFinite(target)) return null;
  const distance = Math.max(0, target - Date.now());
  return {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1_000) % 60),
  };
}

export function EventCountdown({ targetIso, timezone }: { targetIso: string | null; timezone: string }) {
  const [remaining, setRemaining] = useState<RemainingTime | null>(() => targetIso ? calculateRemaining(targetIso) : null);
  const hasExpired = useMemo(() => targetIso ? new Date(targetIso).getTime() <= Date.now() : false, [targetIso]);

  useEffect(() => {
    if (!targetIso || hasExpired) return;
    const update = () => setRemaining(calculateRemaining(targetIso));
    update();
    const timer = window.setInterval(update, 1_000);
    return () => window.clearInterval(timer);
  }, [targetIso, hasExpired]);

  if (!targetIso) {
    return <p className="text-sm font-medium text-muted-foreground">Contagem regressiva disponível em breve</p>;
  }

  if (hasExpired || !remaining) {
    return <p className="text-sm font-medium text-muted-foreground">A data chegou. Acompanhe as informações oficiais.</p>;
  }

  const units = [
    [remaining.days, "dias"],
    [remaining.hours, "horas"],
    [remaining.minutes, "minutos"],
    [remaining.seconds, "segundos"],
  ] as const;

  return (
    <div aria-label={`Contagem regressiva para o evento, horário de ${timezone}`} className="grid grid-cols-4 gap-2 sm:gap-4">
      {units.map(([value, label]) => (
        <div key={label} className="border-l-2 border-primary/20 px-2 sm:px-4">
          <strong className="block text-2xl font-semibold tabular-nums text-primary sm:text-4xl">{String(value).padStart(2, "0")}</strong>
          <span className="text-[11px] text-muted-foreground sm:text-sm">{label}</span>
        </div>
      ))}
    </div>
  );
}