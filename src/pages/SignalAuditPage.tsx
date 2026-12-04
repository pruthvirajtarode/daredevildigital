import SignalLoop from '../components/sections/SignalLoop';
import SEO from '../components/ui/SEO';
import PerformanceTracks from '../components/sections/PerformanceTracks';
import LeadEngineAudit from '../components/sections/LeadEngineAudit';
import ContactForm from '../components/sections/ContactForm';
import SectionHeading from '../components/ui/SectionHeading';

export default function SignalAuditPage() {
  return (
    <div className="min-h-screen bg-brand-navy overflow-hidden">
      <SEO 
        title="The Signal Audit"
        description="We evaluate your Meta Ads pixel data, CAPI tracking, and CRM offline event syncing to find out exactly where the platform algorithm is breaking."
      />
      <SignalLoop headingAs="h1" />
      <LeadEngineAudit />
      <PerformanceTracks />
      <section id="audit-form" className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="DEDICATED AUDIT APPLICATION"
            title="Book Your Lead Engine Audit."
            description="Complete the 4-step diagnostic intake below. Every finding maps directly to Meta's platform configuration standards."
            alignment="center"
          />
          <div className="mt-10">
            <ContactForm funnel="audit" />
          </div>
        </div>
      </section>
    </div>
  );
}
