import LeadEngineAudit from '../components/sections/LeadEngineAudit';
import ContactForm from '../components/sections/ContactForm';
import SectionHeading from '../components/ui/SectionHeading';
import SEO from '../components/ui/SEO';

export default function AuditPage() {
  return (
    <div className="min-h-screen">
      <SEO 
        title="Lead Engine Audit"
        description="Book a deep diagnostic audit of your Meta ads configuration, CAPI signals, and CRM outcomes."
      />
      {/* White spacer matches the fixed navbar height so content starts cleanly below */}
      <div className="bg-brand-offwhite h-20 lg:h-24" />
      <LeadEngineAudit headingAs="h1" />
      <section id="audit-form" className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="DEDICATED AUDIT APPLICATION"
            title="Book Your Lead Engine Audit."
            description="Submit your campaign details below to schedule your six-layer diagnostic and debrief."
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
