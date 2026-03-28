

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
        <div className="text-center mb-10 md:mb-14 max-w-3xl mx-auto">
          <span 
            className="font-medium text-sm uppercase tracking-widest text-primary-foreground/70 animate-fade-up"
          >
            Retrospectiva
          </span>
          <h2 
            className="font-display text-4xl md:text-5xl font-bold mt-3 mb-6 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            1ª Edição 2025
          </h2>
          <div className="space-y-4 animate-fade-up" style={{ animationDelay: "0.2s" }}>
            <p className="text-primary-foreground/80 text-base sm:text-lg leading-relaxed">
              O I Simpósio Piauiense de TEA e TDAH superou todas as expectativas, tornando-se um marco na conscientização e capacitação sobre esses transtornos. Um marco de transformação, unindo conhecimento, empatia e compromisso social.
            </p>
            <p className="text-primary-foreground/80 text-base sm:text-lg leading-relaxed">
              O evento reuniu participantes de diversos municípios do Piauí, Ceará, Maranhão e Tocantins.
            </p>
            <p className="text-primary-foreground/80 text-base sm:text-lg leading-relaxed">
              E o II Simpósio Piauiense de TEA e TDAH chega ainda mais forte e com palestrantes renomados de nível local e nacional, que trarão novas abordagens, estudos atualizados e perspectivas inovadoras sobre o diagnóstico e tratamento destes transtornos.
            </p>
          </div>
        </div>

        {/* Aftermovie Video */}
        <div className="animate-fade-up px-2" style={{ animationDelay: "0.4s" }}>
          <div className="aspect-video max-w-4xl mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-primary-foreground/10">
            <video 
              className="w-full h-full object-cover"
              controls
              preload="none"
              poster="/images/partners/parceiros-banner.jpeg"
            >
              <source src="/videos/aftermovie.mp4#t=0.5" type="video/mp4" />
              Seu navegador não suporta vídeos.
            </video>
          </div>
          <p className="text-center text-primary-foreground/60 font-medium text-sm sm:text-base mt-4 sm:mt-6">
            Aftermovie - Edição 2025
          </p>
        </div>
      </div>
    </section>
  );
}
