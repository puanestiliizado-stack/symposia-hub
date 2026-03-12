import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

interface HeaderProps {
  onLeadClick: () => void;
  onInscricaoClick: () => void;
}

export function Header({ onLeadClick, onInscricaoClick }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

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
          ? 'bg-primary shadow-xl' 
          : 'bg-transparent'
      }`}
    >
      <div className="container-custom flex items-center justify-between h-20 px-6">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-500 ${
            isScrolled 
              ? 'bg-primary-foreground/20' 
              : 'bg-primary-foreground/20 backdrop-blur-sm'
          }`}>
            <span className="font-bold text-xl text-primary-foreground">S</span>
          </div>
          <span className="font-display font-semibold text-sm sm:text-lg transition-colors duration-500 text-primary-foreground">
            Simpósio TEA & TDAH
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {isHomePage ? (
            <>
              <a 
                href="#sobre" 
                className="text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300"
              >
                Sobre
              </a>
              <a 
                href="#palestrantes" 
                className="text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300"
              >
                Palestrantes
              </a>
              <a 
                href="#ingressos" 
                className="text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300"
              >
                Ingressos
              </a>
            </>
          ) : (
            <Link 
              to="/" 
              className="text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300"
            >
              Início
            </Link>
          )}
          <Link 
            to="/noticias" 
            className="text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300"
          >
            Notícias
          </Link>
          <Link 
            to="/minha-area" 
            className="text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300"
          >
            Minha Área
          </Link>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onLeadClick}
            className="rounded-xl px-5 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 transition-all duration-500"
          >
            Mais Informações
          </Button>
          <button 
            onClick={onInscricaoClick}
            className="h-9 rounded-xl px-5 text-sm font-bold bg-white text-primary hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-500 hover:-translate-y-0.5 border-2 border-white"
          >
            Inscreva-se
          </button>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 rounded-xl transition-all duration-300 hover:bg-primary-foreground/10"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen 
            ? <X className="w-6 h-6 text-primary-foreground" /> 
            : <Menu className="w-6 h-6 text-primary-foreground" />
          }
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-background/98 backdrop-blur-xl border-b border-border animate-fade-in shadow-xl">
          <nav className="container-custom flex flex-col gap-2 p-6">
            {isHomePage ? (
              <>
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
              </>
            ) : (
              <Link 
                to="/" 
                className="text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                Início
              </Link>
            )}
            <Link 
              to="/noticias" 
              className="text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Notícias
            </Link>
            <Link 
              to="/minha-area" 
              className="text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium"
              onClick={() => setIsMenuOpen(false)}
            >
              Minha Área
            </Link>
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
