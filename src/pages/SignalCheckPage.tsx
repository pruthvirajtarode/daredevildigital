import { useEffect } from 'react';
import { ShieldCheck, Clock, Target } from 'lucide-react';
import ConfigurationHealthScore from '../components/sections/ConfigurationHealthScore';
import SEO from '../components/ui/SEO';
import { trackCustomEvent } from '../lib/metaPixel';

export default function SignalCheckPage() {
  useEffect(() => {
    // Dedicated custom event so paid ad campaigns & retargeting audiences stay cleanly separated from standard Lead events
    trackCustomEvent('SignalHealthCheckLanding', {
      page_path: '/signal-check'
    });
  }, []);

  return (
    <div className="min-h-screen bg-brand-offwhite">
      <SEO
        title="2-Min Ad Signal Health Check"
        description="Run our free 2-minute automated Ad Signal Health Check to find out if your Meta ads are training on real buyers or dead leads."
      />

      {/* Focused Ad Landing Hero */}
      <section className="bg-brand-navy text-brand-offwhite pt-10 lg:pt-14 pb-10 lg:pb-12 border-b border-white/10 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
        <div className="mx-auto max-w-4xl px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full font-mono text-[11px] font-bold tracking-widest uppercase text-brand-yellow bg-brand-yellow/10 border border-brand-yellow/25 mb-5">
            FREE 2-MINUTE DIAGNOSTIC
          </span>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-brand-purewhite uppercase leading-[1.08] mb-5">
            ARE YOUR ADS TRAINING ON REAL BUYERS OR DEAD LEADS?
          </h1>
          <p className="text-base sm:text-lg text-brand-offwhite/80 max-w-2xl mx-auto leading-relaxed mb-8">
            Answer 6 quick questions about your ad spend, response speed, creative velocity, and Meta conversion feedback. Get an instant score out of 100 and see where your budget is leaking.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-medium text-brand-offwhite/75">
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-yellow" /> Takes under 2 minutes
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-yellow" /> No ad account access required
            </span>
            <span className="inline-flex items-center gap-2">
              <Target className="w-4 h-4 text-brand-yellow" /> Instant score and leak report
            </span>
          </div>
        </div>
      </section>

      {/* Quiz opens immediately above the fold */}
      <ConfigurationHealthScore defaultOpenQuiz />
    </div>
  );
}
