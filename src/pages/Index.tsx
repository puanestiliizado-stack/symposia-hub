import { useState } from "react";
import { Header } from "@/components/landing/Header";

import { HeroSection } from "@/components/landing/HeroSection";
import { SocialProofSection } from "@/components/landing/SocialProofSection";
import { PainSection } from "@/components/landing/PainSection";
import { SolutionSection } from "@/components/landing/SolutionSection";
import { AudienceSection } from "@/components/landing/AudienceSection";
import { WhyTodaySection } from "@/components/landing/WhyTodaySection";
import { AboutSection } from "@/components/landing/AboutSection";
import { DesireSection } from "@/components/landing/DesireSection";
import { StatsSection } from "@/components/landing/StatsSection";
import { SpeakersSection } from "@/components/landing/SpeakersSection";
import { ScheduleSection } from "@/components/landing/ScheduleSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { ScarcitySection } from "@/components/landing/ScarcitySection";
import { TicketsSection } from "@/components/landing/TicketsSection";
import { PreCheckoutSection } from "@/components/landing/PreCheckoutSection";
import { EventInfoSection } from "@/components/landing/EventInfoSection";
import { PartnersSection } from "@/components/landing/PartnersSection";
import { FAQSection } from "@/components/landing/FAQSection";
import { FinalCTASection } from "@/components/landing/FinalCTASection";
import { ConversionStrip } from "@/components/landing/ConversionStrip";
import { Footer } from "@/components/landing/Footer";
import { LeadModal } from "@/components/modals/LeadModal";
import { InscricaoModal } from "@/components/modals/InscricaoModal";
import { GroupInscricaoModal } from "@/components/modals/GroupInscricaoModal";
import { ChatBot } from "@/components/chat/ChatBot";
import { TrustBadges } from "@/components/landing/TrustBadges";
import { TrustSection } from "@/components/landing/TrustSection";
import { TICKET_TYPES } from "@/lib/constants";
import { useLotInfo } from "@/hooks/useLotInfo";

const Index = () => {
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [inscricaoModalOpen, setInscricaoModalOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<keyof typeof TICKET_TYPES>("estudante");
  const { lotInfo } = useLotInfo();

  const handleTicketSelect = (type: keyof typeof TICKET_TYPES) => {
    setSelectedTicket(type);
    setInscricaoModalOpen(true);
  };

  const openInscricao = () => setInscricaoModalOpen(true);

  return (
    <div className="min-h-screen bg-background">
      
      <Header 
        onLeadClick={() => setLeadModalOpen(true)} 
        onInscricaoClick={openInscricao} 
      />
      
      <main>
        <HeroSection onInscricaoClick={openInscricao} lotInfo={lotInfo} />
        <SocialProofSection onInscricaoClick={openInscricao} />
        
        <PainSection />
        <SolutionSection />
        
        <ConversionStrip text="Inscrições na reta final — garanta sua vaga" onClick={openInscricao} />
        
        <AudienceSection />
        <WhyTodaySection onInscricaoClick={openInscricao} />
        
        <ConversionStrip text="Últimas vagas disponíveis" onClick={openInscricao} />
        
        <AboutSection />
        <StatsSection />
        <SpeakersSection />
        <ScheduleSection />
        
        <ConversionStrip text="Não deixe para depois" onClick={openInscricao} />
        
        <BenefitsSection />
        <ScarcitySection onInscricaoClick={openInscricao} />
        
        <DesireSection onInscricaoClick={openInscricao} />
        
        <TicketsSection onSelect={handleTicketSelect} onGroupSelect={() => setGroupModalOpen(true)} lotInfo={lotInfo} />
        <TrustBadges />
        <PreCheckoutSection onInscricaoClick={openInscricao} />
        
        <TrustSection />
        
        <EventInfoSection />
        <PartnersSection />
        
        <ConversionStrip text="Sua vaga pode não estar disponível depois" onClick={openInscricao} />
        
        <FAQSection />
        <FinalCTASection onInscricaoClick={openInscricao} />
      </main>

      <Footer />

      <LeadModal open={leadModalOpen} onOpenChange={setLeadModalOpen} />
      <InscricaoModal 
        open={inscricaoModalOpen} 
        onOpenChange={setInscricaoModalOpen}
        preSelectedTicket={selectedTicket}
        lotInfo={lotInfo}
      />
      <GroupInscricaoModal
        open={groupModalOpen}
        onOpenChange={setGroupModalOpen}
      />
      <ChatBot />
    </div>
  );
};

export default Index;
