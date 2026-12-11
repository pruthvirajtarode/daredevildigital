import { Link } from 'react-router-dom';
import FAQ from '../components/sections/FAQ';
import SEO from '../components/ui/SEO';

export default function FAQPage() {
  return (
    <div className="bg-brand-purewhite flex-1 flex flex-col min-h-[calc(100vh-72px)] lg:min-h-[calc(100vh-88px)]">
      <SEO 
        title="FAQ"
        description="Frequently asked questions about Daredevil Digital's services, management structure, and performance marketing strategies."
      />
      <FAQ headingAs="h1" />

      {/* Discreet parked link for D3 Amanah preview until public launch */}
      <div className="mx-auto max-w-7xl w-full px-6 lg:px-8 pb-10">
        <div className="border-t border-brand-charcoal/10 pt-6 flex items-center justify-end">
          <Link
            to="/d3-amanah"
            className="text-xs font-medium text-brand-charcoal/45 hover:text-brand-navy transition-colors"
          >
            D3 Amanah Preview →
          </Link>
        </div>
      </div>
    </div>
  );
}
