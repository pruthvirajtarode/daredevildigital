import Blueprint from '../components/sections/Blueprint';
import ContactForm from '../components/sections/ContactForm';
import SectionHeading from '../components/ui/SectionHeading';
import SEO from '../components/ui/SEO';

export default function BlueprintPage() {
  return (
    <div className="min-h-screen bg-brand-purewhite">
      <SEO 
        title="The Blueprint"
        description="A six-layer digital marketing execution roadmap mapped before you spend a dollar on paid ads."
      />
      <Blueprint headingAs="h1" />
      <section id="blueprint-form" className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <SectionHeading
            eyebrow="DEDICATED BLUEPRINT APPLICATION"
            title="Request Your Strategic Blueprint."
            description="Tell us about your business and offer below to kick off your 90-day paid acquisition roadmap."
            alignment="center"
          />
          <div className="mt-10">
            <ContactForm funnel="blueprint" />
          </div>
        </div>
      </section>
    </div>
  );
}
