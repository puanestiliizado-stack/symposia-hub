import { Zap, X } from "lucide-react";
import { useState } from "react";

interface UrgencyBarProps {
  remainingInLot: number;
  soldOut: boolean;
}

export function UrgencyBar({ remainingInLot, soldOut }: UrgencyBarProps) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible || soldOut) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-amber-950">
      <div className="container-custom flex items-center justify-center gap-2 py-2 px-4 text-xs sm:text-sm font-semibold relative">
        <Zap className="w-3.5 h-3.5 flex-shrink-0" />
        {remainingInLot <= 50 ? (
          <span>
            <span className="font-bold">{remainingInLot} vagas restantes</span> no lote atual • Não deixe para a última hora
          </span>
        ) : (
          <span>ÚLTIMAS VAGAS DISPONÍVEIS • Lote atual com condições especiais por tempo limitado</span>
        )}
        <button
          onClick={() => setIsVisible(false)}
          className="absolute right-3 p-1 hover:bg-amber-600/20 rounded transition-colors"
          aria-label="Fechar"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
