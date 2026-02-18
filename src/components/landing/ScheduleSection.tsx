import { useState, useRef } from "react";
import { Clock, Coffee, MessageSquare, Award, UtensilsCrossed, CalendarDays, ChevronDown, Heart } from "lucide-react";
import heroLogo from "@/assets/hero-logo.jpeg";

const SCHEDULE_ITEMS = [
  {
    type: "break" as const,
    time: "07:30 - 08:00",
    title: "Coffee Time & Credenciamento",
    icon: Coffee,
  },
  {
    type: "talk" as const,
    number: 1,
    time: "08:00 - 08:50",
    speaker: "Dra. Isadora Cavalcante",
    role: "Pediatra e Neuropediatra",
    topic: "TEA e TDAH na Prática Clínica",
  },
  {
    type: "talk" as const,
    number: 2,
    time: "09:00 - 09:50",
    speaker: "Yan Yoshimitsu",
    role: "Terapeuta Ocupacional",
    topic: "Atividades de Vida Diária (AVD)",
  },
  {
    type: "talk" as const,
    number: 3,
    time: "10:00 - 10:50",
    speaker: "Cida Melo",
    role: "Psicóloga",
    topic: "Psicoeducação para famílias: como fortalecer a rede de apoio? Guiar pais para além do desespero e da culpa.",
  },
  {
    type: "talk" as const,
    number: 4,
    time: "11:00 - 11:50",
    speaker: "Mayanna Magalhães",
    role: "Fonoaudióloga",
    topic: "Nem todo silêncio é paz: Quando a falta de comunicação aprisiona os talentos",
  },
  {
    type: "talk" as const,
    number: 5,
    time: "12:00 - 12:50",
    speaker: "Carol Mota",
    role: "Psicopedagoga",
    topic: "Entre vozes e vivências: A subjetividade da pessoa Autista",
  },
  {
    type: "break" as const,
    time: "12:50 - 14:50",
    title: "Intervalo para Almoço",
    icon: UtensilsCrossed,
  },
  {
    type: "special" as const,
    time: "15:00 - 16:30",
    title: "Roda de Escuta e Apoio Familiar",
    subtitle: "Rodas de conversa conduzidas por psicólogos e terapeutas ocupacionais, voltadas a pais e cuidadores de pessoas com TEA e TDAH. Gratuito.",
    speaker: "Samara Barros e Anabel Madeira",
    speakerRole: "Terapeuta Ocupacional e Psicóloga",
    icon: Heart,
  },
  {
    type: "panel" as const,
    time: "16:30 - 17:30",
    title: "Mesa Redonda — Direitos das Pessoas Autistas e TDAH",
    subtitle: "O que você precisa saber para garantir seus direitos.",
    panelists: [
      { name: "Laura Nascimento", role: "Membro da Comissão do Direito das Pessoas com Autismo - OAB" },
      { name: "Dayane Miranda", role: "Membro da Comissão do Direito das Pessoas com Autismo - OAB" },
    ],
  },
  {
    type: "closing" as const,
    time: "17:30 - 18:30",
    title: "Agradecimentos / Encerramento",
    subtitle: "Os participantes do evento receberão um certificado de 8h.",
    icon: Award,
  },
];

export function ScheduleSection() {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <section id="programacao" className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-background" />

      <div className="container-custom relative">
        {/* Header with logo */}
        <div className="flex flex-col items-center mb-10">
          <img
            src={heroLogo}
            alt="II Simpósio Piauiense de TEA & TDAH"
            className="w-32 h-32 sm:w-40 sm:h-40 object-contain mb-6 rounded-2xl"
          />
          <span className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up">
            Agenda do Evento
          </span>
          <h2
            className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4 animate-fade-up text-center"
            style={{ animationDelay: "0.1s" }}
          >
            Programação
          </h2>
          <p
            className="text-muted-foreground text-lg leading-relaxed animate-fade-up text-center max-w-2xl mb-8"
            style={{ animationDelay: "0.2s" }}
          >
            Confira a programação completa do II Simpósio Piauiense de TEA & TDAH
          </p>

          {/* 3D Expand Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="group relative animate-fade-up"
            style={{ 
              animationDelay: "0.3s",
              perspective: "800px",
            }}
          >
            <div
              className="relative flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-bold text-lg rounded-2xl shadow-xl transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-primary/30"
              style={{
                transform: isOpen ? "rotateX(5deg) scale(0.98)" : "rotateX(0deg) scale(1)",
                transformStyle: "preserve-3d",
                transition: "transform 0.5s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.5s ease",
              }}
            >
              <CalendarDays className="w-6 h-6" />
              <span>{isOpen ? "Fechar Programação" : "Ver Programação Completa"}</span>
              <ChevronDown 
                className="w-5 h-5 transition-transform duration-500"
                style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
              />
              
              {/* Shine effect */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </div>
            </div>
          </button>
        </div>

        {/* 3D Expanding Content */}
        <div
          className="overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{
            maxHeight: isOpen ? `${contentRef.current?.scrollHeight || 3000}px` : "0px",
            opacity: isOpen ? 1 : 0,
            perspective: "1200px",
          }}
        >
          <div
            ref={contentRef}
            className="transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{
              transform: isOpen
                ? "rotateX(0deg) translateZ(0px)"
                : "rotateX(-15deg) translateZ(-100px)",
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Timeline */}
            <div className="max-w-3xl mx-auto relative pt-4 pb-8">
              {/* Vertical line */}
              <div className="absolute left-6 sm:left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/60 via-primary/30 to-primary/60" />

              <div className="space-y-6">
                {SCHEDULE_ITEMS.map((item, index) => (
                  <div
                    key={index}
                    className="relative pl-16 sm:pl-20"
                    style={{
                      opacity: isOpen ? 1 : 0,
                      transform: isOpen
                        ? "translateY(0) rotateX(0deg)"
                        : "translateY(30px) rotateX(-10deg)",
                      transition: `opacity 0.5s ease ${index * 0.07 + 0.3}s, transform 0.5s cubic-bezier(0.23,1,0.32,1) ${index * 0.07 + 0.3}s`,
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {/* Timeline dot */}
                    <div
                      className={`absolute left-4 sm:left-6 w-4 h-4 rounded-full border-2 top-5 ${
                        item.type === "talk"
                          ? "bg-primary border-primary shadow-lg shadow-primary/30"
                          : item.type === "panel"
                          ? "bg-accent border-accent shadow-lg shadow-accent/30"
                          : item.type === "special"
                          ? "bg-primary border-primary shadow-lg shadow-primary/30"
                          : item.type === "closing"
                          ? "bg-amber-500 border-amber-500 shadow-lg shadow-amber-500/30"
                          : "bg-muted-foreground/40 border-muted-foreground/40"
                      }`}
                    />

                    {item.type === "talk" ? (
                      <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                            {item.number}ª Palestra
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {item.time}
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-foreground text-base sm:text-lg group-hover:text-primary transition-colors">
                          {item.speaker}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-2">{item.role}</p>
                        <p className="text-sm text-foreground/80 font-medium leading-relaxed">
                          <span className="text-primary">Tema:</span> {item.topic}
                        </p>
                      </div>
                    ) : item.type === "panel" ? (
                      <div className="bg-gradient-to-br from-accent/10 to-primary/10 border border-accent/30 rounded-2xl p-5 sm:p-6">
                        <div className="flex items-center gap-2 mb-3">
                          <MessageSquare className="w-4 h-4 text-accent" />
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {item.time}
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-foreground text-base sm:text-lg mb-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-foreground/70 mb-4">{item.subtitle}</p>
                        <div className="space-y-2">
                          {item.panelists?.map((p, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-accent" />
                              <span className="text-sm font-medium text-foreground">{p.name}</span>
                              <span className="text-xs text-muted-foreground">— {p.role}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : item.type === "special" ? (
                      <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 rounded-2xl p-5 sm:p-6">
                        <div className="flex items-center gap-2 mb-3">
                          {item.icon && <item.icon className="w-4 h-4 text-primary" />}
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {item.time}
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-foreground text-base sm:text-lg mb-1">
                          {item.title}
                        </h3>
                        <p className="text-sm text-foreground/70 mb-3">{item.subtitle}</p>
                        {item.speaker && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary" />
                            <span className="text-sm font-medium text-foreground">{item.speaker}</span>
                            <span className="text-xs text-muted-foreground">— {item.speakerRole}</span>
                          </div>
                        )}
                      </div>
                    ) : item.type === "closing" ? (
                      <div className="bg-gradient-to-r from-amber-500/10 to-primary/10 border border-amber-500/30 rounded-2xl p-5 sm:p-6 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Award className="w-5 h-5 text-amber-500" />
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {item.time}
                          </span>
                        </div>
                        <h3 className="font-display font-semibold text-foreground text-base sm:text-lg">
                          {item.title}
                        </h3>
                        <p className="text-sm text-primary font-medium mt-2">{item.subtitle}</p>
                      </div>
                    ) : (
                      <div className="bg-muted/50 border border-border/50 rounded-xl p-4 flex items-center gap-3">
                        {item.icon && <item.icon className="w-5 h-5 text-muted-foreground" />}
                        <div>
                          <p className="font-medium text-foreground text-sm">{item.title}</p>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {item.time}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
