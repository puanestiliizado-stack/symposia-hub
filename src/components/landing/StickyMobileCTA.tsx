import { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";

interface StickyMobileCTAProps {
  onClick: () => void;
}

export function StickyMobileCTA({ onClick }: StickyMobileCTAProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden p-3 bg-background/95 backdrop-blur-md border-t border-border/50 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.1)]">
      <button
        onClick={onClick}
        className="w-full h-12 text-sm font-bold rounded-xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-amber-950 shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
      >
        Garantir minha vaga
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
