import parceirosImg from "@/assets/parceiros-banner.jpg";

export function PartnersSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background" />

      <div className="container-custom relative">
        <div className="text-center mb-16 max-w-3xl mx-auto">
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
          className="max-w-5xl mx-auto animate-fade-up rounded-2xl overflow-hidden shadow-2xl border border-border/40"
          style={{ animationDelay: "0.2s" }}
        >
          <img
            src={parceirosImg}
            alt="Parceiros e apoiadores do II Simpósio Piauiense de TEA & TDAH"
            loading="lazy"
            decoding="async"
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
