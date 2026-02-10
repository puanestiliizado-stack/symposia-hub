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
            src="/images/partners/sponsors-banner.jpeg" 
            alt="Realização: Lado B, Co-Produção: Evolue Marketing, Apoio: CTI Brinquedos, Casa Massa, Casa Segura, ServControl, Mayanna Magalhães, X Brasil"
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
