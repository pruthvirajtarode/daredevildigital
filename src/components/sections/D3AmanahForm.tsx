import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Check } from 'lucide-react';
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
  tierCode: 'starter' | 'growth' | 'enterprise';
  tierName: string;
  backendTierDetail: string;
}

const ANNUAL_SCALE_OPTIONS: ScaleOption[] = [
  {
    label: 'Up to 250 high-ticket units per year',
    tierCode: 'starter',
    tierName: 'Starter',
    backendTierDetail: 'Starter (S$149/mo billed annually | Up to 250 high-ticket units/yr | 1,250 WA alerts/yr)',
  },
  {
    label: '251 to 1,500 high-ticket units per year',
    tierCode: 'growth',
    tierName: 'Growth',
    backendTierDetail: 'Growth (S$349/mo billed annually | Up to 1,500 high-ticket units/yr | 1/7 Pooling + Delivery Zones + Field App + 7,500 WA alerts/yr)',
  },
  {
    label: '1,501+ high-ticket units per year',
    tierCode: 'enterprise',
    tierName: 'Enterprise',
    backendTierDetail: 'Enterprise (S$649/mo billed annually | 1,501+ high-ticket units/yr | Multi-brand + Website Order Sync + Direct WABA Billing)',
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
  const [touched, setTouched] = useState<Partial<Record<keyof FieldErrors, boolean>>>({});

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

  const validateSingleField = (field: keyof typeof formData, value: string): string | null => {
    switch (field) {
      case 'fullName':
        return validatePersonName(value, 'Full name', 3);
      case 'agencyName':
        return validateBusinessName(value, 'Agency / business name');
      case 'whatsapp':
        return validatePhoneNumber(value, 'WhatsApp number');
      case 'website':
        return validateOptionalUrl(value);
      case 'setupNeed':
        return value ? null : 'Please select what you need most right now.';
      case 'annualScale':
        return value ? null : 'Please select your estimated annual shares or units volume.';
      case 'email':
        return validateEmailAddress(value);
      default:
        return null;
    }
  };

  const updateField = (field: keyof typeof formData, value: string) => {
    const cleanVal = field === 'whatsapp' ? sanitizePhoneInput(value) : value;
    setFormData((prev) => ({ ...prev, [field]: cleanVal }));
    setTouched((prev) => ({ ...prev, [field]: true }));

    // Live validation while typing
    const liveError = validateSingleField(field, cleanVal);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.submit;
      if (liveError) {
        next[field as keyof FieldErrors] = liveError;
      } else {
        delete next[field as keyof FieldErrors];
      }
      return next;
    });
  };

  const handleBlur = (field: keyof typeof formData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const liveError = validateSingleField(field, formData[field]);
    setErrors((prev) => {
      const next = { ...prev };
      if (liveError) next[field as keyof FieldErrors] = liveError;
      else delete next[field as keyof FieldErrors];
      return next;
    });
  };

  const isFieldValid = (field: keyof FieldErrors) =>
    Boolean(touched[field]) && !errors[field] && Boolean(formData[field as keyof typeof formData]?.trim());

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: FieldErrors = {};

    if (targetStep === 1) {
      const nameErr = validatePersonName(formData.fullName, 'Full name', 3);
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
        nextErrors.annualScale = 'Please select your estimated annual shares or units volume.';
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
        const errData = await response.json().catch(() => ({}));
        setIsSubmitting(false);
        if (errData?.field === 'email') {
          setErrors({ email: errData.message || 'Please enter a valid email address.' });
        } else {
          setErrors({ submit: errData?.message || 'Something went wrong while sending your request. Please try again.' });
        }
        return;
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
        <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0D113E] mb-3">
          Walkthrough Requested.
        </h3>
        <p className="text-base sm:text-lg text-brand-charcoal/80 mb-8 leading-relaxed">
          Thank you, {formData.fullName}. We will reach out via WhatsApp within 2 business hours to lock in your 15-min live walkthrough.
        </p>
        <Button onClick={() => window.location.reload()} variant="primary">
          Submit Another Request
        </Button>
      </motion.div>
    );
  }

  const inputClass = (field: keyof FieldErrors) => {
    const hasError = errors[field];
    const valid = isFieldValid(field);
    return `w-full border-b-2 py-2.5 pr-8 bg-transparent focus:outline-none transition-colors text-brand-charcoal ${
      hasError
        ? 'border-rose-500 focus:border-rose-600'
        : valid
        ? 'border-emerald-500 focus:border-emerald-600'
        : 'border-brand-charcoal/20 focus:border-brand-navy'
    }`;
  };

  return (
    <div className="bg-brand-purewhite p-6 sm:p-10 md:p-12 rounded-2xl shadow-xl max-w-3xl mx-auto w-full border border-brand-charcoal/5">
      <div className="mb-8 flex justify-between items-center border-b border-brand-charcoal/10 pb-5 gap-4">
        <h3 className="font-display text-xl md:text-2xl font-bold text-[#0D113E]">
          {step === 1 && 'Your Organisation Details'}
          {step === 2 && "What's Your Current Setup?"}
          {step === 3 && 'Annual Campaign Scale'}
          {step === 4 && 'Lock In Your Demo'}
        </h3>
        <span className="text-[#0D113E] font-bold font-display text-sm whitespace-nowrap shrink-0">
          Step {step} of 4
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
                <div className="relative">
                  <input
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    onBlur={() => handleBlur('fullName')}
                    className={inputClass('fullName')}
                    placeholder="e.g. Ahmad bin Hassan"
                  />
                  {isFieldValid('fullName') && (
                    <Check className="h-4 w-4 text-emerald-600 absolute right-1 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                {errors.fullName && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  Agency / Business Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    autoComplete="organization"
                    value={formData.agencyName}
                    onChange={(e) => updateField('agencyName', e.target.value)}
                    onBlur={() => handleBlur('agencyName')}
                    className={inputClass('agencyName')}
                    placeholder="Your agency or organisation name"
                  />
                  {isFieldValid('agencyName') && (
                    <Check className="h-4 w-4 text-emerald-600 absolute right-1 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                {errors.agencyName && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.agencyName}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-brand-navy mb-2">
                  WhatsApp Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={formData.whatsapp}
                    onChange={(e) => updateField('whatsapp', e.target.value)}
                    onBlur={() => handleBlur('whatsapp')}
                    className={inputClass('whatsapp')}
                    placeholder="+65 8XXX XXXX"
                  />
                  {isFieldValid('whatsapp') && (
                    <Check className="h-4 w-4 text-emerald-600 absolute right-1 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                {errors.whatsapp && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.whatsapp}</span>
                  </p>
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
                <div className="relative">
                  <input
                    type="url"
                    inputMode="url"
                    value={formData.website}
                    onChange={(e) => updateField('website', e.target.value)}
                    onBlur={() => handleBlur('website')}
                    className={inputClass('website')}
                    placeholder="https://youragency.com (or leave blank if none)"
                  />
                  {isFieldValid('website') && (
                    <Check className="h-4 w-4 text-emerald-600 absolute right-1 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                {errors.website && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.website}</span>
                  </p>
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
                <label className="block text-sm font-bold text-[#0D113E] mb-2">
                  Estimated Annual Shares / Units *
                </label>
                <p className="text-xs text-brand-charcoal/65 mb-4">
                  Across Qurban, Aqiqah, food pack drives, grocery aid, and community contributions.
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
                <div className="relative">
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    className={inputClass('email')}
                    placeholder="you@youragency.com"
                  />
                  {isFieldValid('email') && (
                    <Check className="h-4 w-4 text-emerald-600 absolute right-1 top-1/2 -translate-y-1/2" />
                  )}
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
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
                  placeholder="e.g. Organised payment ledger, 1/7 share pooling, field partner mobile app, or QR certificates..."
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
                    {isSubmitting ? 'Sending...' : 'Book 15-Min Walkthrough'}
                    {!isSubmitting && <ArrowRight className="ml-2 w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs sm:text-sm text-center text-brand-charcoal/70 pt-1">
                  We will reach out via WhatsApp within 2 business hours to confirm your live walkthrough slot.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
