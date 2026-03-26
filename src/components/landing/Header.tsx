import { Button } from "@/components/ui/button";
import { Menu, X, User, LogIn, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const PURCHASE_URL = "https://simpósio-piteaetdah.com.br";
const SUPPORT_WHATSAPP = "https://wa.me/5586999077363?text=Ol%C3%A1,%20preciso%20de%20suporte%20sobre%20o%20simp%C3%B3sio.";

interface HeaderProps {
  onLeadClick: () => void;
  onInscricaoClick: () => void;
}

export function Header({ onLeadClick, onInscricaoClick }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsLoggedIn(!!session);
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const navLinkClass = "text-primary-foreground/80 hover:text-primary-foreground font-medium transition-all duration-300";
  const mobileLinkClass = "text-muted-foreground hover:text-foreground transition-colors py-3 px-4 rounded-xl hover:bg-muted font-medium";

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
        <nav className="hidden md:flex items-center gap-6">
          {isHomePage ? (
            <>
              <a href="#sobre" className={navLinkClass}>Sobre</a>
              <a href="#palestrantes" className={navLinkClass}>Palestrantes</a>
              <a href="#ingressos" className={navLinkClass}>Ingressos</a>
              <a href="#faq" className={navLinkClass}>FAQ</a>
            </>
          ) : (
            <Link to="/" className={navLinkClass}>Início</Link>
          )}
          <Link to="/noticias" className={navLinkClass}>Notícias</Link>

          <a
            href={SUPPORT_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className={`${navLinkClass} flex items-center gap-1.5`}
          >
            <MessageCircle className="w-4 h-4" />
            Suporte
          </a>

          {isLoggedIn ? (
            <Link to="/minha-area" className={`${navLinkClass} flex items-center gap-1.5`}>
              <User className="w-4 h-4" />
              Minha Área
            </Link>
          ) : (
            <Link to="/login" className={`${navLinkClass} flex items-center gap-1.5`}>
              <LogIn className="w-4 h-4" />
              Login
            </Link>
          )}

          <a
            href={PURCHASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 rounded-xl px-5 text-sm font-bold bg-white text-primary hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-500 hover:-translate-y-0.5 border-2 border-white inline-flex items-center"
          >
            Quero me inscrever
          </a>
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
                <a href="#sobre" className={mobileLinkClass} onClick={() => setIsMenuOpen(false)}>Sobre</a>
                <a href="#palestrantes" className={mobileLinkClass} onClick={() => setIsMenuOpen(false)}>Palestrantes</a>
                <a href="#ingressos" className={mobileLinkClass} onClick={() => setIsMenuOpen(false)}>Ingressos</a>
                <a href="#faq" className={mobileLinkClass} onClick={() => setIsMenuOpen(false)}>FAQ</a>
              </>
            ) : (
              <Link to="/" className={mobileLinkClass} onClick={() => setIsMenuOpen(false)}>Início</Link>
            )}
            <Link to="/noticias" className={mobileLinkClass} onClick={() => setIsMenuOpen(false)}>Notícias</Link>

            <a
              href={SUPPORT_WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className={`${mobileLinkClass} flex items-center gap-2`}
              onClick={() => setIsMenuOpen(false)}
            >
              <MessageCircle className="w-4 h-4" />
              Suporte
            </a>

            {isLoggedIn ? (
              <Link to="/minha-area" className={`${mobileLinkClass} flex items-center gap-2`} onClick={() => setIsMenuOpen(false)}>
                <User className="w-4 h-4" />
                Minha Área
              </Link>
            ) : (
              <Link to="/login" className={`${mobileLinkClass} flex items-center gap-2`} onClick={() => setIsMenuOpen(false)}>
                <LogIn className="w-4 h-4" />
                Login
              </Link>
            )}

            <div className="flex flex-col gap-3 pt-4 mt-2 border-t border-border">
              <a
                href={PURCHASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-bold bg-primary text-primary-foreground shadow-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Quero garantir minha vaga
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
