import { ShieldCheck, Lock, BadgeCheck, Globe } from "lucide-react";

const badges = [
  { icon: ShieldCheck, label: "Ambiente seguro" },
  { icon: Lock, label: "Dados protegidos" },
  { icon: BadgeCheck, label: "Inscrição confiável" },
  { icon: Globe, label: "Site oficial" },
];

export function TrustBadges() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-4 px-4">
      {badges.map((badge, i) => (
        <div key={i} className="flex items-center gap-2 text-muted-foreground">
          <badge.icon className="w-4 h-4 text-primary/70" />
          <span className="text-xs sm:text-sm font-medium tracking-wide">{badge.label}</span>
          {i < badges.length - 1 && (
            <span className="hidden sm:inline text-border ml-4">•</span>
          )}
        </div>
      ))}
    </div>
  );
}
