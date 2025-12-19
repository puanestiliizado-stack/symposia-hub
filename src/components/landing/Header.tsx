import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";

interface HeaderProps {
  onLeadClick: () => void;
  onInscricaoClick: () => void;
}

export function Header({ onLeadClick, onInscricaoClick }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-background/95 backdrop-blur-xl shadow-lg border-b border-border/50' 
          : 'bg-transparent'
      }`}
    >
      <div className="container-custom flex items-center justify-between h-20 px-6">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 ${
            isScrolled 
              ? 'bg-primary shadow-lg' 
              : 'bg-primary-foreground/20 backdrop-blur-sm'
          }`}>
            <span className={`font-bold text-xl ${isScrolled ? 'text-primary-foreground' : 'text-primary-foreground'}`}>S</span>
          </div>
          <span className={`font-display font-semibold text-lg hidden sm:block transition-colors duration-500 ${
            isScrolled ? 'text-foreground' : 'text-primary-foreground'
          }`}>
            Simpósio TEA & TDAH
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <a 
            href="#sobre" 
            className={`font-medium transition-all duration-300 hover:opacity-100 ${
              isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-primary-foreground/80 hover:text-primary-foreground'
            }`}
          >
            Sobre
          </a>
          <a 
            href="#palestrantes" 
            className={`font-medium transition-all duration-300 hover:opacity-100 ${
              isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-primary-foreground/80 hover:text-primary-foreground'
            }`}
          >
            Palestrantes
          </a>
          <a 
            href="#ingressos" 
            className={`font-medium transition-all duration-300 hover:opacity-100 ${
              isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-primary-foreground/80 hover:text-primary-foreground'
            }`}
          >
            Ingressos
          </a>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onLeadClick}
            className={`rounded-xl px-5 transition-all duration-500 ${
              isScrolled 
                ? 'border-border hover:bg-muted' 
                : 'border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 backdrop-blur-sm'
            }`}
          >
            Mais Informações
          </Button>
          <Button 
            size="sm" 
            onClick={onInscricaoClick}
            className="rounded-xl px-5 shadow-lg hover:shadow-xl transition-all duration-500 hover:-translate-y-0.5"
          >
            Inscreva-se
          </Button>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className={`md:hidden p-2 rounded-xl transition-all duration-300 ${
            isScrolled ? 'hover:bg-muted' : 'hover:bg-primary-foreground/10'
          }`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen 
            ? <X className={`w-6 h-6 ${isScrolled ? 'text-foreground' : 'text-primary-foreground'}`} /> 
            : <Menu className={`w-6 h-6 ${isScrolled ? 'text-foreground' : 'text-primary-foreground'}`} />
          }
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-background/98 backdrop-blur-xl border-b border-border animate-fade-in shadow-xl">
          <nav className="container-custom flex flex-col gap-2 p-6">
            <a 
              href="#sobre" 
              className="text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Sobre
            </a>
            <a 
              href="#palestrantes" 
              className="text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Palestrantes
            </a>
            <a 
              href="#ingressos" 
              className="text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Ingressos
            </a>
            <div className="flex flex-col gap-3 pt-4 mt-2 border-t border-border">
              <Button 
                variant="outline" 
                onClick={() => { onLeadClick(); setIsMenuOpen(false); }}
                className="rounded-xl"
              >
                Mais Informações
              </Button>
              <Button 
                onClick={() => { onInscricaoClick(); setIsMenuOpen(false); }}
                className="rounded-xl shadow-lg"
              >
                Inscreva-se
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
