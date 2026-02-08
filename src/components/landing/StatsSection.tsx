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

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-12">
          {STATS.map((stat, index) => (
            <div 
              key={index} 
              className="text-center p-4 sm:p-6 lg:p-8 rounded-2xl bg-primary-foreground/5 backdrop-blur-sm border border-primary-foreground/10 animate-fade-up hover:bg-primary-foreground/10 transition-all duration-500 group"
              style={{ animationDelay: `${(index + 3) * 0.1}s` }}
            >
              <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-2 sm:mb-3 bg-gradient-to-b from-primary-foreground to-primary-foreground/70 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-500">
                {stat.value}
              </div>
              <div className="text-primary-foreground/70 text-xs sm:text-sm uppercase tracking-wider font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Aftermovie Video */}
        <div className="mt-12 sm:mt-16 lg:mt-20 animate-fade-up px-2" style={{ animationDelay: "0.6s" }}>
          <div className="aspect-video max-w-4xl mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-primary-foreground/10">
            <video 
              className="w-full h-full object-cover"
              controls
              poster="/videos/aftermovie-poster.jpg"
            >
              <source src="/videos/aftermovie.mp4" type="video/mp4" />
              Seu navegador não suporta vídeos.
            </video>
          </div>
          <p className="text-center text-primary-foreground/60 font-medium text-sm sm:text-base mt-4 sm:mt-6">
            Aftermovie - Edição 2024
          </p>
        </div>
      </div>
    </section>
  );
}
