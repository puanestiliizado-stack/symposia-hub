import { useState } from "react";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { AudienceSection } from "@/components/landing/AudienceSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { StatsSection } from "@/components/landing/StatsSection";
import { SpeakersSection } from "@/components/landing/SpeakersSection";
import { ScheduleSection } from "@/components/landing/ScheduleSection";
import { TicketsSection } from "@/components/landing/TicketsSection";
import { EventInfoSection } from "@/components/landing/EventInfoSection";
import { PartnersSection } from "@/components/landing/PartnersSection";
import { FAQSection } from "@/components/landing/FAQSection";
import { Footer } from "@/components/landing/Footer";
import { LeadModal } from "@/components/modals/LeadModal";
import { InscricaoModal } from "@/components/modals/InscricaoModal";
import { ChatBot } from "@/components/chat/ChatBot";
import { TICKET_TYPES } from "@/lib/constants";
import { useLotInfo } from "@/hooks/useLotInfo";

const Index = () => {
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [inscricaoModalOpen, setInscricaoModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<keyof typeof TICKET_TYPES>("estudante");
  const { lotInfo } = useLotInfo();

  const handleTicketSelect = (type: keyof typeof TICKET_TYPES) => {
    setSelectedTicket(type);
    setInscricaoModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onLeadClick={() => setLeadModalOpen(true)} 
        onInscricaoClick={() => setInscricaoModalOpen(true)} 
      />
      
      <main>
        <HeroSection onInscricaoClick={() => setInscricaoModalOpen(true)} lotInfo={lotInfo} />
        <AudienceSection />
        <AboutSection />
        <StatsSection />
        <SpeakersSection />
        <ScheduleSection />
        <TicketsSection onSelect={handleTicketSelect} lotInfo={lotInfo} />
        <EventInfoSection />
        <PartnersSection />
        <FAQSection />
      </main>

      <Footer />

      <LeadModal open={leadModalOpen} onOpenChange={setLeadModalOpen} />
      <InscricaoModal 
        open={inscricaoModalOpen} 
        onOpenChange={setInscricaoModalOpen}
        preSelectedTicket={selectedTicket}
        lotInfo={lotInfo}
      />
      <ChatBot />
    </div>
  );
};

export default Index;