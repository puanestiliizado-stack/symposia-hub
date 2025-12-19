import { STATS } from "@/lib/constants";

export function StatsSection() {
  return (
    <section className="section-padding bg-primary text-primary-foreground">
      <div className="container-custom">
        <div className="text-center mb-12 animate-fade-up">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Edição 2024: Um Sucesso!
          </h2>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto">
            A primeira edição do Simpósio reuniu centenas de participantes 
            de diversas cidades, consolidando-se como referência na área.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, index) => (
            <div 
              key={index} 
              className="text-center animate-fade-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="text-4xl md:text-5xl font-bold mb-2">
                {stat.value}
              </div>
              <div className="text-primary-foreground/70 text-sm uppercase tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Video placeholder */}
        <div className="mt-16 animate-fade-up" style={{ animationDelay: "0.4s" }}>
          <div className="aspect-video max-w-4xl mx-auto rounded-2xl overflow-hidden bg-primary-foreground/10 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-4">
                <div className="w-0 h-0 border-t-8 border-t-transparent border-l-12 border-l-primary-foreground border-b-8 border-b-transparent ml-1" />
              </div>
              <p className="text-primary-foreground/60">Aftermovie - Em breve</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}