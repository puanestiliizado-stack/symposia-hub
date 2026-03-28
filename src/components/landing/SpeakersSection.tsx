import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { SPEAKERS } from "@/lib/constants";
import { SpeakerModal } from "./SpeakerModal";

type Speaker = typeof SPEAKERS[number];

export function SpeakersSection() {
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSpeakerClick = (speaker: Speaker) => {
    setSelectedSpeaker(speaker);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSpeaker(null);
  };

  return (
    <>
      <section id="palestrantes" className="section-padding relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-muted/40 via-muted/20 to-background" />
        
        <div className="container-custom relative">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <span 
              className="text-primary font-medium text-sm uppercase tracking-widest animate-fade-up"
            >
              Especialistas
            </span>
            <h2 
              className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6 animate-fade-up"
              style={{ animationDelay: "0.1s" }}
            >
              Palestrantes
            </h2>
            <p 
              className="text-muted-foreground text-lg leading-relaxed animate-fade-up"
              style={{ animationDelay: "0.2s" }}
            >
              Profissionais renomados que compartilharão seus conhecimentos 
              e experiências durante o evento. <span className="text-primary font-medium">Clique para saber mais.</span>
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {SPEAKERS.map((speaker, index) => (
              <Card 
                key={speaker.id} 
                className="premium-card overflow-hidden border-0 animate-fade-up group cursor-pointer transition-all duration-500 hover:shadow-2xl hover:-translate-y-2"
                style={{ 
                  animationDelay: `${(index + 3) * 0.1}s`,
                  transformStyle: "preserve-3d",
                }}
                onClick={() => handleSpeakerClick(speaker)}
              >
                <CardContent className="p-0">
                  <div className="aspect-square overflow-hidden relative">
                    <img
                      src={speaker.image}
                      alt={speaker.name}
                      loading="lazy"
                      decoding="async"
                      width={400}
                      height={400}
                      className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                    />
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Click indicator */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                      <div className="bg-white/20 backdrop-blur-sm px-3 sm:px-6 py-2 sm:py-3 rounded-full border border-white/30 text-white text-xs sm:text-sm font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        Ver biografia
                      </div>
                    </div>
                  </div>
                  <div className="p-4 sm:p-6 lg:p-8 text-center relative">
                    {/* Decorative line */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 sm:w-16 h-1 bg-gradient-to-r from-primary/50 to-accent/50 rounded-full transition-all duration-500 group-hover:w-20 sm:group-hover:w-24" />
                    <h3 className="font-display font-semibold text-sm sm:text-lg lg:text-xl text-foreground mt-2 group-hover:text-primary transition-colors duration-300 line-clamp-1 lg:line-clamp-none">
                      {speaker.name}
                    </h3>
                    <p className="text-primary text-xs sm:text-sm mt-1 sm:mt-2 font-medium line-clamp-1 lg:line-clamp-none">{speaker.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <SpeakerModal 
        speaker={selectedSpeaker}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
