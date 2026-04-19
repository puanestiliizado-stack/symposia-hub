import { Zap, MapPin } from "lucide-react";

export function TopUrgencyBar() {
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-9 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 shadow-md">
      <div className="container-custom h-full flex items-center justify-center px-4">
        <p className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-center">
          <Zap className="w-3.5 h-3.5 fill-amber-950 flex-shrink-0 animate-pulse" />
          <span>Acontece hoje</span>
          <span className="text-amber-950/50">•</span>
          <MapPin className="w-3.5 h-3.5 flex-shrink-0 hidden sm:inline" />
          <span>Ingresso também no local</span>
        </p>
      </div>
    </div>
  );
}
