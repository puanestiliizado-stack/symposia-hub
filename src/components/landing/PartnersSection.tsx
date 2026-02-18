import { Disc3 } from "lucide-react";

export function PartnersSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />
      
      <div className="container-custom relative">
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <span className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up">
            Parceiros
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Quem faz acontecer
          </h2>
        </div>

        <div 
          className="max-w-5xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.2s" }}
        >
          <img 
            src="/images/partners/parceiros-banner.jpeg" 
            alt="Realização: Lado B, Co-Produção: Evolue Marketing, ETI Brinquedos, Apoio: Casa Massa, Casa Segura, ServControl, Mayanna Magalhães, Trade Comunicação, X Brasil"
            className="w-full h-auto object-contain"
          />
        </div>

        {/* História da Lado B */}
        <div 
          className="mt-16 max-w-3xl mx-auto animate-fade-up"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="p-8 sm:p-10 rounded-2xl bg-card/60 backdrop-blur-sm border border-border/30">
            <div className="flex items-center gap-4 mb-6">
              <img 
                src="/images/ladob-logo.png" 
                alt="Logo Lado B" 
                className="w-[76px] h-[76px] rounded-xl object-contain"
              />
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  Lado B
                </h3>
                <p className="text-xs uppercase tracking-widest text-primary font-medium">
                  Produção &amp; Criação
                </p>
              </div>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
              No vinil, o "Lado B" revelava a essência dos artistas. Inspirados por esse conceito, 
              posicionamos a <strong className="text-foreground">Lado B</strong> como uma agência de 
              comunicação, tráfego pago e experiências, com uma grande bagagem em marketing esportivo 
              e atuação híbrida em outros segmentos. Nossa missão é dar voz à verdadeira essência da 
              marca e despertar o seu Lado B.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
