import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  onLeadClick: () => void;
  onInscricaoClick: () => void;
}

export function Header({ onLeadClick, onInscricaoClick }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container-custom flex items-center justify-between h-16 px-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">S</span>
          </div>
          <span className="font-display font-semibold text-lg hidden sm:block">
            Simpósio TEA & TDAH
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <a href="#sobre" className="text-muted-foreground hover:text-foreground transition-colors">
            Sobre
          </a>
          <a href="#palestrantes" className="text-muted-foreground hover:text-foreground transition-colors">
            Palestrantes
          </a>
          <a href="#ingressos" className="text-muted-foreground hover:text-foreground transition-colors">
            Ingressos
          </a>
          <Button variant="outline" size="sm" onClick={onLeadClick}>
            Mais Informações
          </Button>
          <Button size="sm" onClick={onInscricaoClick}>
            Inscreva-se
          </Button>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-background border-b border-border animate-fade-in">
          <nav className="container-custom flex flex-col gap-4 p-4">
            <a 
              href="#sobre" 
              className="text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Sobre
            </a>
            <a 
              href="#palestrantes" 
              className="text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Palestrantes
            </a>
            <a 
              href="#ingressos" 
              className="text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Ingressos
            </a>
            <div className="flex flex-col gap-2 pt-2">
              <Button variant="outline" onClick={() => { onLeadClick(); setIsMenuOpen(false); }}>
                Mais Informações
              </Button>
              <Button onClick={() => { onInscricaoClick(); setIsMenuOpen(false); }}>
                Inscreva-se
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}