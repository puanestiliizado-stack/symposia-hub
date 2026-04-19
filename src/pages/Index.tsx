import { lazy, Suspense, useState } from "react";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { TopUrgencyBar } from "@/components/landing/TopUrgencyBar";
import { TrustBar } from "@/components/landing/TrustBar";
import { WhyStaySection } from "@/components/landing/WhyStaySection";
import { PainSection } from "@/components/landing/PainSection";
import { SolutionSection } from "@/components/landing/SolutionSection";
import { AudienceSection } from "@/components/landing/AudienceSection";
import { AindaDaTempoBlock } from "@/components/landing/AindaDaTempoBlock";
import { StickyMobileCTA } from "@/components/landing/StickyMobileCTA";
import { LeadModal } from "@/components/modals/LeadModal";
import { InscricaoModal } from "@/components/modals/InscricaoModal";
import { GroupInscricaoModal } from "@/components/modals/GroupInscricaoModal";
import { TICKET_TYPES } from "@/lib/constants";
import { useLotInfo } from "@/hooks/useLotInfo";

// Lazy load below-fold sections
const SpeakersSection = lazy(() => import("@/components/landing/SpeakersSection").then(m => ({ default: m.SpeakersSection })));
const ScheduleSection = lazy(() => import("@/components/landing/ScheduleSection").then(m => ({ default: m.ScheduleSection })));
const BenefitsSection = lazy(() => import("@/components/landing/BenefitsSection").then(m => ({ default: m.BenefitsSection })));
const TicketsSection = lazy(() => import("@/components/landing/TicketsSection").then(m => ({ default: m.TicketsSection })));
const TrustBadges = lazy(() => import("@/components/landing/TrustBadges").then(m => ({ default: m.TrustBadges })));
const StatsSection = lazy(() => import("@/components/landing/StatsSection").then(m => ({ default: m.StatsSection })));
const ConversionStrip = lazy(() => import("@/components/landing/ConversionStrip").then(m => ({ default: m.ConversionStrip })));
const PreCheckoutSection = lazy(() => import("@/components/landing/PreCheckoutSection").then(m => ({ default: m.PreCheckoutSection })));
const TrustSection = lazy(() => import("@/components/landing/TrustSection").then(m => ({ default: m.TrustSection })));
const EventInfoSection = lazy(() => import("@/components/landing/EventInfoSection").then(m => ({ default: m.EventInfoSection })));
const PartnersSection = lazy(() => import("@/components/landing/PartnersSection").then(m => ({ default: m.PartnersSection })));
const FAQSection = lazy(() => import("@/components/landing/FAQSection").then(m => ({ default: m.FAQSection })));
const FinalCTASection = lazy(() => import("@/components/landing/FinalCTASection").then(m => ({ default: m.FinalCTASection })));
const Footer = lazy(() => import("@/components/landing/Footer").then(m => ({ default: m.Footer })));
const VendaNaHoraSection = lazy(() => import("@/components/landing/VendaNaHoraSection").then(m => ({ default: m.VendaNaHoraSection })));
const ChatBot = lazy(() => import("@/components/chat/ChatBot").then(m => ({ default: m.ChatBot })));

function LazyFallback() {
  return <div className="py-16" />;
}

const Index = () => {
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [inscricaoModalOpen, setInscricaoModalOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<keyof typeof TICKET_TYPES>("estudante");
  const { lotInfo } = useLotInfo();

  const [pendingCoupon, setPendingCoupon] = useState<string | undefined>();
  const handleTicketSelect = (type: keyof typeof TICKET_TYPES, couponCode?: string) => {
    setSelectedTicket(type);
    setPendingCoupon(couponCode);
    setInscricaoModalOpen(true);
  };

  const openInscricao = () => setInscricaoModalOpen(true);

  return (
    <div className="min-h-screen bg-background">
      <TopUrgencyBar />
      <Header 
        onLeadClick={() => setLeadModalOpen(true)} 
        onInscricaoClick={openInscricao} 
      />
      
      <main>
        {/* ABOVE THE FOLD — loaded eagerly */}
        <HeroSection onInscricaoClick={openInscricao} lotInfo={lotInfo} />
        <AindaDaTempoBlock onInscricaoClick={openInscricao} />
        <TrustBar />
        <WhyStaySection />
        <PainSection />
        <SolutionSection />
        <AudienceSection />

        {/* BELOW THE FOLD — lazy loaded */}
        <Suspense fallback={<LazyFallback />}>
          <ConversionStrip text="Garanta sua participação e viva este momento de aprendizado e conexão" onClick={openInscricao} />
          
          <SpeakersSection />
          <ScheduleSection />
          
          <BenefitsSection />
          
          <VendaNaHoraSection />
          <TicketsSection onSelect={handleTicketSelect} onGroupSelect={() => setGroupModalOpen(true)} lotInfo={lotInfo} />
          <TrustBadges />
          
          <StatsSection />
          
          <PreCheckoutSection onInscricaoClick={openInscricao} />
          <TrustSection />
          
          <EventInfoSection />
          <PartnersSection />
          
          <FAQSection />
          <FinalCTASection onInscricaoClick={openInscricao} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>

      {/* Sticky mobile CTA */}
      <StickyMobileCTA onClick={openInscricao} />

      <LeadModal open={leadModalOpen} onOpenChange={setLeadModalOpen} />
      <InscricaoModal 
        open={inscricaoModalOpen} 
        onOpenChange={setInscricaoModalOpen}
        preSelectedTicket={selectedTicket}
        lotInfo={lotInfo}
        autoCoupon={pendingCoupon}
      />
      <GroupInscricaoModal
        open={groupModalOpen}
        onOpenChange={setGroupModalOpen}
      />
      <Suspense fallback={null}>
        <ChatBot />
      </Suspense>
    </div>
  );
};

export default Index;
