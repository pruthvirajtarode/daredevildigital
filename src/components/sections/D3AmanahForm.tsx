import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import Button from '../ui/Button';
import { trackEvent, trackCustomEvent, getCookie, generateEventId } from '../../lib/metaPixel';
import { getAttribution } from '../../lib/attribution';
import {
  sanitizePhoneInput,
  validatePersonName,
  validateBusinessName,
  validatePhoneNumber,
  validateOptionalUrl,
  validateEmailAddress,
} from '../../lib/formValidation';

const SETUP_NEEDS = [
  'Full booking website + backend automation',
  'Backend automation only (plug into existing site)',
  'Website + social media management + full automation',
] as const;

interface ScaleOption {
  label: string;
  tierCode: 'growth' | 'scale' | 'enterprise';
  tierName: string;
  backendTierDetail: string;
}

const ANNUAL_SCALE_OPTIONS: ScaleOption[] = [
  {
    label: 'Under 500 orders / year',
    tierCode: 'growth',
    tierName: 'Tier 1: Growth',
    backendTierDetail: 'Tier 1: Growth (S$149/mo | S$1,788/yr billed annually | Setup S$800 | Up to 500 orders/yr)',
  },
  {
    label: '500 to 2,000 orders / year',
    tierCode: 'scale',
    tierName: 'Tier 2: Scale',
    backendTierDetail: 'Tier 2: Scale (S$299/mo | S$3,588/yr billed annually | Setup S$1,500 | Up to 2,000 orders/yr)',
  },
  {
    label: '2,000+ orders / year',
    tierCode: 'enterprise',
    tierName: 'Tier 3: Enterprise',
    backendTierDetail: 'Tier 3: Enterprise (S$599/mo | S$7,188/yr billed annually | Setup S$2,500+ | Up to 6,000 orders/yr)',
  },
];

type FieldErrors = Partial<Record<
  'fullName' | 'agencyName' | 'whatsapp' | 'website' | 'setupNeed' | 'annualScale' | 'email' | 'submit',
  string
>>;

export default function D3AmanahForm() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const [formData, setFormData] = useState({
    fullName: '',
    agencyName: '',
    whatsapp: '',
    website: '',
    setupNeed: '',
    annualScale: '',
    email: '',
    demoNotes: '',
    _honey: '',
  });

  const updateField = (field: keyof typeof formData, value: string) => {
    const cleanVal = field === 'whatsapp' ? sanitizePhoneInput(value) : value;
    setFormData((prev) => ({ ...prev, [field]: cleanVal }));
    setErrors((prev) => {
      if (!prev[field as keyof FieldErrors] && !prev.submit) return prev;
      const next = { ...prev };
      delete next[field as keyof FieldErrors];
      delete next.submit;
      return next;
    });
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: FieldErrors = {};

    if (targetStep === 1) {
      const nameErr = validatePersonName(formData.fullName, 'Full name');
      const agencyErr = validateBusinessName(formData.agencyName, 'Agency / business name');
      const phoneErr = validatePhoneNumber(formData.whatsapp, 'WhatsApp number');
      if (nameErr) nextErrors.fullName = nameErr;
      if (agencyErr) nextErrors.agencyName = agencyErr;
      if (phoneErr) nextErrors.whatsapp = phoneErr;
    }

    if (targetStep === 2) {
      const urlErr = validateOptionalUrl(formData.website);
      if (urlErr) nextErrors.website = urlErr;
      if (!formData.setupNeed) {
        nextErrors.setupNeed = 'Please select what you need most right now.';
      }
    }

    if (targetStep === 3) {
      if (!formData.annualScale) {
        nextErrors.annualScale = 'Please select your estimated annual Qurban & Aqiqah order scale.';
      }
    }

    if (targetStep === 4) {
      const emailErr = validateEmailAddress(formData.email);
      if (emailErr) nextErrors.email = emailErr;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const nextStep = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, 4));
  };

  const prevStep = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setIsSubmitting(true);

    const nameParts = formData.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || formData.fullName.trim();
    const lastName = nameParts.slice(1).join(' ') || 'Agency';

    const matchedTier =
      ANNUAL_SCALE_OPTIONS.find((opt) => opt.label === formData.annualScale) ||
      ANNUAL_SCALE_OPTIONS[0];

    const metaEventId = generateEventId('amanah');
    const customEventId = generateEventId('amanah_custom');

    const structuredSummary = [
      `Recommended Backend Pack: ${matchedTier.backendTierDetail}`,
      `Estimated Annual Scale: ${formData.annualScale}`,
      `Primary Need: ${formData.setupNeed}`,
      formData.website.trim() ? `Current Website: ${formData.website.trim()}` : 'Current Website: None provided',
      formData.demoNotes.trim()
        ? `Specific Demo Request: ${formData.demoNotes.trim()}`
        : 'Specific Demo Request: Full D3 Amanah 15 min walkthrough',
    ].join(' | ');

    const payload = {
      fullName: formData.fullName.trim(),
      firstName,
      lastName,
      businessName: formData.agencyName.trim(),
      website: formData.website.trim() || 'None',
      services: ['D3 Amanah', matchedTier.tierName, formData.setupNeed],
      monthlyRevenue: formData.annualScale,
      paidAdsBudget: `Backend Pack: ${matchedTier.backendTierDetail}`,
      recommendedTierDetail: matchedTier.backendTierDetail,
      challenge: formData.setupNeed,
      phone: formData.whatsapp.trim(),
      email: formData.email.trim(),
      demoNotes: formData.demoNotes.trim() || 'Full D3 Amanah 15 min walkthrough',
      enquiry: structuredSummary,
      _honey: formData._honey,
      source: 'D3 Amanah Form',
      funnelType: 'amanah',
      recommendedTier: matchedTier.tierCode,
      attribution: getAttribution(),
      meta: {
        eventId: metaEventId,
        customEventName: 'D3 Amanah Form',
        customEventId,
        contentName: 'D3 Amanah Form',
        fbp: getCookie('_fbp'),
        fbc: getCookie('_fbc'),
        eventSourceUrl: window.location.href,
      },
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to submit form');
      }

      const eventParams = {
        content_name: 'D3 Amanah Form',
        content_category: matchedTier.tierName,
        funnel_type: 'amanah',
      };

      trackEvent('Lead', eventParams, metaEventId);
      trackCustomEvent('D3 Amanah Form', eventParams, customEventId);

      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (error) {
      console.error('D3 Amanah submission failed', error);
      setIsSubmitting(false);
      setErrors({ submit: 'Something went wrong while sending your request. Please try again.' });
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-brand-purewhite p-8 sm:p-12 rounded-2xl shadow-xl text-center max-w-2xl mx-auto border border-brand-charcoal/5"
      >
        <CheckCircle2 className="w-16 h-16 text-[#25D366] mx-auto mb-5" />
        <h3 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy mb-3">
          WALKTHROUGH REQUESTED.
        </h3>
        <p className="text-base sm:text-lg text-brand-charcoal/80 mb-8 leading-relaxed">
          Thank you, {formData.fullName}. We will reach out via WhatsApp within 2 business hours to lock in your March 2027 onboarding slot.
        </p>
        <Button onClick={() => window.location.reload()} variant="primary">
          Submit Another Request
        </Button>
      </motion.div>
    );
  }

  const inputClass = (hasError?: string) =>
    `w-full border-b-2 py-2.5 bg-transparent focus:outline-none transition-colors text-brand-charcoal ${
      hasError ? 'border-rose-500 focus:border-rose-600' : 'border-brand-charcoal/20 focus:border-brand-navy'
    }`;

  return (
    <div className="bg-brand-purewhite p-6 sm:p-10 md:p-12 rounded-2xl shadow-xl max-w-3xl mx-auto w-full border border-brand-charcoal/5">
      <div className="mb-8 flex justify-between items-center border-b border-brand-charcoal/10 pb-5 gap-4">
        <h3 className="font-display text-xl md:text-2xl font-bold text-brand-navy">
          {step === 1 && 'YOUR AGENCY DETAILS'}
          {step === 2 && "WHAT'S YOUR CURRENT SETUP?"}
          {step === 3 && 'ANNUAL SCALE'}
          {step === 4 && 'LOCK IN YOUR DEMO'}
        </h3>
        <span className="text-brand-navy font-bold font-display tracking-widest text-sm whitespace-nowrap shrink-0">
          0{step} / 04
        </span>
      </div>

      <form
        noValidate
        onSubmit={step === 4 ? handleSubmit : (e) => { e.preventDefault(); nextStep(); }}
      >
        <input
          type="text"
          name="_honey"
          style={{ display: 'none' }}
          tabIndex={-1}
          autoComplete="off"
          value={formData._honey}
          onChange={(e) => updateField('_honey', e.target.value)}
        />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="amanah-step1"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  value={formData.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className={inputClass(errors.fullName)}
                  placeholder="e.g. Ahmad bin Hassan"
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Agency / Business Name *
                </label>
                <input
                  type="text"
                  autoComplete="organization"
                  value={formData.agencyName}
                  onChange={(e) => updateField('agencyName', e.target.value)}
                  className={inputClass(errors.agencyName)}
                  placeholder="Your Qurban & Aqiqah agency name"
                />
                {errors.agencyName && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.agencyName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  WhatsApp Number *
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={formData.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                  className={inputClass(errors.whatsapp)}
                  placeholder="+65 8XXX XXXX"
                />
                {errors.whatsapp && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.whatsapp}</p>
                )}
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit">
                  NEXT <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="amanah-step2"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Current Website URL (if any)
                </label>
                <input
                  type="url"
                  inputMode="url"
                  value={formData.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  className={inputClass(errors.website)}
                  placeholder="https://youragency.com (or leave blank if none)"
                />
                {errors.website && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.website}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-3">
                  What do you need most right now? *
                </label>
                <div className="space-y-3">
                  {SETUP_NEEDS.map((option) => {
                    const isSelected = formData.setupNeed === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => updateField('setupNeed', option)}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'border-brand-navy bg-brand-navy text-white shadow-md'
                            : 'border-brand-charcoal/15 text-brand-navy hover:border-brand-navy/50 bg-brand-offwhite/50'
                        }`}
                      >
                        <span>{option}</span>
                        {isSelected && <CheckCircle2 className="h-5 w-5 text-brand-yellow shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {errors.setupNeed && (
                  <p className="mt-2 text-xs font-semibold text-rose-600">{errors.setupNeed}</p>
                )}
              </div>

              <div className="pt-4 flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>
                  <ArrowLeft className="mr-2 w-4 h-4" /> BACK
                </Button>
                <Button type="submit">
                  NEXT <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="amanah-step3"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Estimated Annual Qurban & Aqiqah Orders *
                </label>
                <p className="text-xs text-brand-charcoal/65 mb-4">
                  Select the option that best matches your yearly order volume so we can tailor your walkthrough.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {ANNUAL_SCALE_OPTIONS.map((option) => {
                    const isSelected = formData.annualScale === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => updateField('annualScale', option.label)}
                        className={`w-full text-left px-5 py-4 rounded-xl border-2 text-base font-bold transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'border-brand-navy bg-brand-navy text-brand-yellow shadow-md'
                            : 'border-brand-charcoal/15 text-brand-navy hover:border-brand-navy/50 bg-brand-offwhite/50'
                        }`}
                      >
                        <span>{option.label}</span>
                        {isSelected && <CheckCircle2 className="h-5 w-5 text-brand-yellow shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {errors.annualScale && (
                  <p className="mt-2 text-xs font-semibold text-rose-600">{errors.annualScale}</p>
                )}
              </div>

              <div className="pt-4 flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>
                  <ArrowLeft className="mr-2 w-4 h-4" /> BACK
                </Button>
                <Button type="submit">
                  NEXT <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="amanah-step4"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={inputClass(errors.email)}
                  placeholder="you@youragency.com"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Anything specific you want to see in the demo?
                </label>
                <textarea
                  rows={3}
                  value={formData.demoNotes}
                  onChange={(e) => updateField('demoNotes', e.target.value)}
                  className="w-full border-b-2 border-brand-charcoal/20 py-2.5 bg-transparent focus:border-brand-navy focus:outline-none transition-colors resize-none text-brand-charcoal"
                  placeholder="e.g. PayNow installments, 1/7th cow share pooling, WhatsApp automation, or QR certificates..."
                />
              </div>

              {errors.submit && (
                <p className="text-sm font-semibold text-rose-600">{errors.submit}</p>
              )}

              <div className="pt-4 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                  <Button type="button" variant="outline" onClick={prevStep}>
                    <ArrowLeft className="mr-2 w-4 h-4" /> BACK
                  </Button>
                  <Button
                    type="submit"
                    variant="secondary"
                    size="lg"
                    disabled={isSubmitting}
                    className="font-bold"
                  >
                    {isSubmitting ? 'SENDING...' : 'Book 15 Min Walkthrough'}
                    {!isSubmitting && <ArrowRight className="ml-2 w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs sm:text-sm text-center text-brand-charcoal/70 pt-1">
                  We'll reach out via WhatsApp within 2 business hours to lock in your March 2027 onboarding slot.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
