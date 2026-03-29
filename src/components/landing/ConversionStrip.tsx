import { Zap } from "lucide-react";

interface ConversionStripProps {
  text: string;
  onClick?: () => void;
}

export function ConversionStrip({ text, onClick }: ConversionStripProps) {
  return (
    <div className="py-4 sm:py-5 px-4 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-y border-primary/10">
      <div className="container-custom flex items-center justify-center gap-3">
        <Zap className="w-4 h-4 text-primary flex-shrink-0" />
        <span className="text-foreground font-semibold text-sm sm:text-base">{text}</span>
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
