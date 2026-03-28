import { useState } from "react";

export function PartnersSection() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const cards = [
    {
      type: "banner" as const,
      title: "Parceiros Oficiais",
    },
    {
      type: "ladob" as const,
      title: "Lado B Criativo",
    },
  ];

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

        {/* 3D Stack */}
        <div
          className="max-w-4xl mx-auto animate-fade-up"
          style={{
            perspective: "1200px",
            animationDelay: "0.2s",
          }}
        >
          <div className="relative flex flex-col items-center gap-0" style={{ transformStyle: "preserve-3d" }}>
            {/* Card 1 - Banner de Parceiros (back card) */}
            <div
              className="w-full transition-all duration-700 ease-out cursor-pointer"
              style={{
                transform:
                  hoveredIndex === 0
                    ? "translateZ(60px) translateY(-20px) rotateX(2deg) scale(1.02)"
                    : hoveredIndex === 1
                    ? "translateZ(-40px) translateY(-30px) rotateX(4deg) scale(0.95)"
                    : "translateZ(0px) translateY(0px) rotateX(3deg) scale(0.97)",
                transformStyle: "preserve-3d",
                zIndex: hoveredIndex === 0 ? 20 : 10,
              }}
              onMouseEnter={() => setHoveredIndex(0)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div
                className="rounded-2xl overflow-hidden border border-border/40 shadow-xl bg-card"
                style={{
                  boxShadow:
                    hoveredIndex === 0
                      ? "0 30px 60px -15px hsl(var(--primary) / 0.25), 0 15px 30px -10px rgba(0,0,0,0.2)"
                      : "0 20px 40px -15px rgba(0,0,0,0.15), 0 10px 20px -10px rgba(0,0,0,0.1)",
                }}
              >
                <div className="p-3 sm:p-4 bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border/30">
                  <p className="text-xs uppercase tracking-widest text-primary font-bold text-center">
                    ✨ Parceiros & Apoiadores
                  </p>
                </div>
                <img
                  src="/images/partners/parceiros-banner.jpeg"
                  alt="Realização: Lado B, Co-Produção: Evolue Marketing, ETI Brinquedos, Apoio: Casa Massa, Casa Segura, ServControl, Mayanna Magalhães, Trade Comunicação, X Brasil"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>

            {/* Card 2 - Lado B (front card) */}
            <div
              className="w-[95%] sm:w-[90%] transition-all duration-700 ease-out cursor-pointer -mt-8 sm:-mt-12"
              style={{
                transform:
                  hoveredIndex === 1
                    ? "translateZ(80px) translateY(-10px) rotateX(-1deg) scale(1.02)"
                    : hoveredIndex === 0
                    ? "translateZ(20px) translateY(10px) rotateX(-2deg) scale(0.98)"
                    : "translateZ(40px) translateY(0px) rotateX(-1deg) scale(1)",
                transformStyle: "preserve-3d",
                zIndex: hoveredIndex === 1 ? 20 : 15,
              }}
              onMouseEnter={() => setHoveredIndex(1)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <div
                className="p-8 sm:p-10 rounded-2xl bg-card/90 backdrop-blur-md border border-border/40"
                style={{
                  boxShadow:
                    hoveredIndex === 1
                      ? "0 35px 70px -15px hsl(var(--primary) / 0.3), 0 20px 40px -10px rgba(0,0,0,0.25)"
                      : "0 25px 50px -15px rgba(0,0,0,0.2), 0 12px 25px -10px rgba(0,0,0,0.12)",
                }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="relative"
                    style={{
                      transform: "translateZ(20px)",
                    }}
                  >
                    <img
                      src="/images/ladob-logo.png"
                      alt="Logo Lado B"
                      loading="lazy"
                      decoding="async"
                      width={76}
                      height={76}
                      className="w-[76px] h-[76px] rounded-xl object-contain ring-2 ring-primary/20"
                    />
                    <div className="absolute -inset-1 rounded-xl bg-primary/10 blur-md -z-10" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                      Lado B
                    </h3>
                    <p className="text-xs uppercase tracking-widest text-primary font-medium">
                      Agência de Marketing
                    </p>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                  A{" "}
                  <strong className="text-foreground">Lado B Criativo</strong> é
                  uma agência consolidada no mercado piauiense, especialista em
                  gestão de marketing corporativo, educacional, esportivo e
                  institucional. Com mais de{" "}
                  <strong className="text-foreground">
                    150 eventos realizados
                  </strong>{" "}
                  nas mais diversas cidades piauienses, atua com foco em ativação
                  de marcas, gestão de redes sociais, tráfego pago, campanhas,
                  assessoria de imprensa, estratégias comerciais, branding,
                  produção audiovisual, análise de marcas, marketing de
                  influência, inteligência artificial e trade marketing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
