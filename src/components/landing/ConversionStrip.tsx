import { Zap } from "lucide-react";

interface ConversionStripProps {
  text: string;
  onClick?: () => void;
}

export function ConversionStrip({ text, onClick }: ConversionStripProps) {
  return (
    <div className="py-4 sm:py-5 px-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-y border-primary/10">
      <div className="container-custom flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
        <div className="flex items-center gap-3">
          <Zap className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-foreground font-semibold text-sm sm:text-base">{text}</span>
        </div>
        <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs sm:text-sm">• 15% OFF no PIX esta semana</span>
        {onClick && (
          <button
            onClick={onClick}
            className="ml-2 text-primary font-bold text-sm hover:underline cursor-pointer"
          >
            Inscreva-se →
          </button>
        )}
      </div>
    </div>
  );
}
