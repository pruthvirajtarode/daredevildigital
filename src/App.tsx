import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Work from './pages/Work';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import SignalAuditPage from './pages/SignalAuditPage';
import FAQPage from './pages/FAQPage';
import AuditPage from './pages/AuditPage';
import BlueprintPage from './pages/BlueprintPage';
import D3AmanahPage from './pages/D3AmanahPage';
import SignalCheckPage from './pages/SignalCheckPage';
import LeadAgentPage from './pages/LeadAgentPage';
import WhatsAppBotPage from './pages/WhatsAppBotPage';
import MetaPixelRouteTracker from './components/MetaPixelRouteTracker';

function App() {
  return (
    <Router>
      <MetaPixelRouteTracker />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          
          {/* Direct service redirect for Performance Marketing */}
          <Route path="/performance-marketing" element={<Navigate to="/services/performance-marketing" replace />} />
          
          {/* Separate pages for sections */}
          <Route path="/signal-audit" element={<SignalAuditPage />} />
          <Route path="/signal-check" element={<SignalCheckPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/blueprint" element={<BlueprintPage />} />
          <Route path="/d3-amanah" element={<D3AmanahPage />} />
          <Route path="/faq" element={<FAQPage />} />
          
          <Route path="/work" element={<Work />} />
          <Route path="/contact" element={<Contact />} />
          {/* Private internal workspaces (password-protected, not indexed) */}
          <Route path="/internal/lead-agent" element={<LeadAgentPage />} />
          <Route path="/internal/whatsapp-bot" element={<WhatsAppBotPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
