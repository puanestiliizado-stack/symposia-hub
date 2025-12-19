import { STATS } from "@/lib/constants";

export function StatsSection() {
  return (
    <section className="section-padding relative overflow-hidden bg-primary text-primary-foreground">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
      
      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 1px)`,
        backgroundSize: '48px 48px'
      }} />
      
      <div className="container-custom relative">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span 
            className="font-medium text-sm uppercase tracking-widest text-primary-foreground/70 animate-fade-up"
          >
            Retrospectiva
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            Edição 2024: Um Sucesso!
          </h2>
          <p 
            className="text-primary-foreground/80 text-lg leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            A primeira edição do Simpósio reuniu centenas de participantes 
            de diversas cidades, consolidando-se como referência na área.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {STATS.map((stat, index) => (
            <div 
              key={index} 
              className="text-center p-8 rounded-2xl bg-primary-foreground/5 backdrop-blur-sm border border-primary-foreground/10 animate-fade-up hover:bg-primary-foreground/10 transition-all duration-500 group"
              style={{ animationDelay: `${(index + 3) * 0.1}s` }}
            >
              <div className="text-5xl md:text-6xl font-bold mb-3 bg-gradient-to-b from-primary-foreground to-primary-foreground/70 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-500">
                {stat.value}
              </div>
              <div className="text-primary-foreground/70 text-sm uppercase tracking-wider font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Video placeholder */}
        <div className="mt-20 animate-fade-up" style={{ animationDelay: "0.6s" }}>
          <div className="aspect-video max-w-4xl mx-auto rounded-3xl overflow-hidden bg-primary-foreground/10 flex items-center justify-center backdrop-blur-sm border border-primary-foreground/10 hover:bg-primary-foreground/15 transition-all duration-500 group cursor-pointer">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-foreground/30 transition-all duration-500 group-hover:scale-110">
                <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-primary-foreground border-b-[12px] border-b-transparent ml-2" />
              </div>
              <p className="text-primary-foreground/60 font-medium">Aftermovie - Em breve</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
