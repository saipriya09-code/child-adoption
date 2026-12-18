import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { AdoptionInfoSection } from './components/AdoptionInfoSection';
import { ChildrenSection } from './components/ChildrenSection';
import { DocumentsSection } from './components/DocumentsSection';
import { RegistrationSection } from './components/RegistrationSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { CoordinatorPortalModal } from './components/CoordinatorPortalModal';

export default function App() {
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FCFDFE] text-slate-800">
        <Header />

        <main className="flex-1">
          <HeroSection />
          <AboutSection />
          <AdoptionInfoSection onOpenChat={() => setChatOpen(true)} />
          <ChildrenSection />
          <DocumentsSection />
          <RegistrationSection />
          <ContactSection />
        </main>

        <Footer
          onOpenLegal={(type) => setLegalDoc(type)}
          onOpenCoordinatorPortal={() => setPortalOpen(true)}
        />

        <ChatWidget isOpen={chatOpen} onToggle={setChatOpen} />

        <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
        <CoordinatorPortalModal open={portalOpen} onClose={() => setPortalOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}
