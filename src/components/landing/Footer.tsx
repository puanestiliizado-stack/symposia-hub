import { Instagram, Facebook, Linkedin, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative bg-foreground text-background py-20 overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-background/20 to-transparent" />
      
      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
        backgroundSize: '48px 48px'
      }} />
      
      <div className="container-custom px-4 sm:px-6 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-16">
          {/* Brand */}
          <div className="space-y-4 sm:space-y-6 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-12 sm:w-14 h-12 sm:h-14 rounded-xl bg-primary flex items-center justify-center shadow-lg">
                <span className="text-primary-foreground font-bold text-xl sm:text-2xl">S</span>
              </div>
              <span className="font-display font-semibold text-lg sm:text-xl">
                Simpósio TEA & TDAH
              </span>
            </div>
            <p className="text-background/70 leading-relaxed text-sm sm:text-base">
              Promovendo conhecimento, inclusão e acolhimento para famílias 
              e profissionais.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4 sm:mb-6 text-base sm:text-lg">Links Rápidos</h4>
            <ul className="space-y-3 sm:space-y-4 text-background/70 text-sm sm:text-base">
              <li>
                <a href="#sobre" className="hover:text-background transition-colors duration-300 flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary group-hover:scale-150 transition-transform duration-300" />
                  Sobre
                </a>
              </li>
              <li>
                <a href="#palestrantes" className="hover:text-background transition-colors duration-300 flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary group-hover:scale-150 transition-transform duration-300" />
                  Palestrantes
                </a>
              </li>
              <li>
                <a href="#ingressos" className="hover:text-background transition-colors duration-300 flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary group-hover:scale-150 transition-transform duration-300" />
                  Ingressos
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold mb-4 sm:mb-6 text-base sm:text-lg">Redes Sociais</h4>
            <div className="flex gap-3 sm:gap-4">
              <a 
                href="#" 
                className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-background/10 flex items-center justify-center hover:bg-primary hover:shadow-lg transition-all duration-500 hover:-translate-y-1 group"
                aria-label="Instagram"
              >
                <Instagram className="w-4 sm:w-5 h-4 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a 
                href="#" 
                className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-background/10 flex items-center justify-center hover:bg-primary hover:shadow-lg transition-all duration-500 hover:-translate-y-1 group"
                aria-label="Facebook"
              >
                <Facebook className="w-4 sm:w-5 h-4 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a 
                href="#" 
                className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-background/10 flex items-center justify-center hover:bg-primary hover:shadow-lg transition-all duration-500 hover:-translate-y-1 group"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 sm:w-5 h-4 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a 
                href="#" 
                className="w-10 sm:w-12 h-10 sm:h-12 rounded-xl bg-background/10 flex items-center justify-center hover:bg-primary hover:shadow-lg transition-all duration-500 hover:-translate-y-1 group"
                aria-label="Email"
              >
                <Mail className="w-4 sm:w-5 h-4 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-background/10 mt-10 sm:mt-16 pt-6 sm:pt-10 text-center text-xs sm:text-sm text-background/50 space-y-1">
          <p>© 2025 Simpósio TEA & TDAH. Todos os direitos reservados.</p>
          <p>CNPJ: 52.027.649/0001-08</p>
        </div>
      </div>
    </footer>
  );
}
