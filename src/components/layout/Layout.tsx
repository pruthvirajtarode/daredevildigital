import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollToTop from '../ui/ScrollToTop';
import FloatingWhatsApp from '../ui/FloatingWhatsApp';
import ScrollToHash from '../ui/ScrollToHash';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isInternalRoute = location.pathname.startsWith('/internal/');

  if (isInternalRoute) {
    return (
      <div className="flex min-h-screen flex-col bg-brand-offwhite font-body text-brand-charcoal">
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-brand-offwhite font-body text-brand-charcoal">
      <ScrollToHash />
      <Navbar />
      <main className="flex-1 flex flex-col pt-[72px] lg:pt-[88px]">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
      <ScrollToTop />
    </div>
  );
}
