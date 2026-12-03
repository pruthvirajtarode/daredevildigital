import { useEffect, useState, useRef } from 'react';
import { motion, useAnimation, useInView, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, AlertTriangle, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackCustomEvent, getCookie, generateEventId } from '../../lib/metaPixel';
import { getAttribution } from '../../lib/attribution';

interface ConfigurationHealthScoreProps {
  defaultOpenQuiz?: boolean;
}

type QuizOption = {
  label: string;
  sublabel: string;
  points: number;
  leak?: string;
  track?: 'audit' | 'blueprint';
};

type QuizQuestion = {
  id: string;
  eyebrow: string;
  question: string;
  options: QuizOption[];
};

const quizQuestions: QuizQuestion[] = [
  {
    id: 'spend',
    eyebrow: '01 / AD SPEND',
    question: 'What is your current monthly spend on Meta Ads?',
    options: [
      {
        label: 'Under S$2,000 / Not running yet',
        sublabel: 'Early stage or planning a fresh campaign build',
        points: 10,
        track: 'blueprint'
      },
      {
        label: 'S$2,000 to S$5,000 / month',
        sublabel: 'Active spend with live pixel and lead data',
        points: 15,
        track: 'audit'
      },
      {
        label: 'S$5,000+ / month',
        sublabel: 'Scaling budgets where small signal leaks cost thousands',
        points: 20,
        track: 'audit'
      }
    ]
  },
  {
    id: 'capi',
    eyebrow: '02 / SIGNAL INTEGRITY',
    question: 'How are conversion events currently tracked on your site or funnel?',
    options: [
      {
        label: 'Browser Pixel only (or not sure)',
        sublabel: 'Relying on standard browser cookies without server backup',
        points: 4,
        leak: 'Browser-only tracking typically drops 25 to 40% of conversion signals due to iOS privacy limits and ad blockers.'
      },
      {
        label: 'Basic CAPI plugin, never audited',
        sublabel: 'Default partner integration without manual EMQ / dedup checks',
        points: 12,
        leak: 'Unaudited CAPI plugins frequently suffer from low Event Match Quality and duplicate firing that confuse Meta.'
      },
      {
        label: 'Custom Server-Side CAPI with Deduplication',
        sublabel: 'Verified Event Match Quality with hashed first-party buyer data',
        points: 20
      }
    ]
  },
  {
    id: 'crm',
    eyebrow: '03 / CLOSED-LOOP FEEDBACK',
    question: 'Does Meta receive feedback when a lead actually qualifies or buys?',
    options: [
      {
        label: 'No, Meta only optimizes for form fills or messages',
        sublabel: 'Every submission is weighted equally regardless of buyer intent',
        points: 3,
        leak: 'Your campaigns are optimizing for cheap form clickers instead of real buyers, padding your CRM with dead leads.'
      },
      {
        label: 'We track sales in a CRM, but do not sync back to Meta',
        sublabel: 'Offline conversion outcomes stay disconnected from Ads Manager',
        points: 10,
        leak: 'Your CRM holds valuable buyer data that Meta never sees, blocking the algorithm from finding lookalike buyers.'
      },
      {
        label: 'Yes, qualified leads and closed sales feed back automatically',
        sublabel: 'Active offline conversion loop training delivery on real revenue',
        points: 20
      }
    ]
  },
  {
    id: 'qualification',
    eyebrow: '04 / LEAD HANDLING',
    question: 'How do you filter and respond to incoming ad leads?',
    options: [
      {
        label: 'Basic Instant Form (name/phone) + manual follow-up',
        sublabel: 'Low friction capture with replies when staff have time',
        points: 6,
        leak: 'Zero-friction instant forms paired with slow manual replies attract tire-kickers and cut close rates sharply.'
      },
      {
        label: 'Landing page or qualifying questions + manual follow-up',
        sublabel: 'Some filtering in place, manual WhatsApp/phone outreach',
        points: 13,
        leak: 'Qualifying filters help, but adding automated speed-to-lead routing prevents warm prospects from going cold.'
      },
      {
        label: 'Qualified funnel + instant WhatsApp / CRM automation',
        sublabel: 'High-intent filtering with immediate response workflows',
        points: 20
      }
    ]
  },
  {
    id: 'creative',
    eyebrow: '05 / CREATIVE & SATURATION',
    question: 'How often do you test fresh ad hooks and monitor audience fatigue?',
    options: [
      {
        label: 'Same 1 to 3 ads running until costs spike',
        sublabel: 'Creative swaps only happen after performance drops',
        points: 5,
        leak: 'Unmonitored frequency and ad fatigue silently inflate Cost Per Qualified Lead long before most accounts react.'
      },
      {
        label: 'New ads occasionally each month',
        sublabel: 'Ad-hoc creative refreshes without systematic hook testing',
        points: 12,
        leak: 'Ad-hoc edits often trigger unnecessary learning-phase resets without isolating winning buyer hooks.'
      },
      {
        label: 'Structured creative testing tracked against buyer CPA',
        sublabel: 'Ongoing hook & angle iteration backed by conversion metrics',
        points: 20
      }
    ]
  }
];

export default function ConfigurationHealthScore({ defaultOpenQuiz = false }: ConfigurationHealthScoreProps) {
  const [score, setScore] = useState(0);
  const [mode, setMode] = useState<'overview' | 'quiz' | 'result'>(defaultOpenQuiz ? 'quiz' : 'overview');
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizOption>>({});

  // Optional report email capture state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [isSendingReport, setIsSendingReport] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const controls = useAnimation();

  const computedScore = Object.values(answers).reduce((sum, opt) => sum + opt.points, 0);
  const recommendedTrack = answers.spend?.track === 'blueprint' ? 'blueprint' : 'audit';
  const detectedLeaks = Object.values(answers)
    .map((opt) => opt.leak)
    .filter((leak): leak is string => Boolean(leak))
    .slice(0, 3);

  const displayScore = mode === 'result' ? computedScore : score;

  useEffect(() => {
    if (isInView && mode === 'overview') {
      controls.start({
        pathLength: 0.43,
        transition: { duration: 1.8, ease: 'easeOut' }
      });

      const end = 43;
      const duration = 1800;
      const startTime = performance.now();

      const animate = (timestamp: number) => {
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setScore(Math.round(eased * end));
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setScore(end);
        }
      };

      requestAnimationFrame(animate);
    }
  }, [isInView, controls, mode]);

  useEffect(() => {
    if (mode === 'result') {
      controls.start({
        pathLength: Math.max(0.08, computedScore / 100),
        transition: { duration: 1.2, ease: 'easeOut' }
      });
    }
  }, [mode, computedScore, controls]);

  const handleSelectOption = (questionId: string, option: QuizOption) => {
    const updated = { ...answers, [questionId]: option };
    setAnswers(updated);

    if (currentStep < quizQuestions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      const finalScore = Object.values(updated).reduce((sum, opt) => sum + opt.points, 0);
      const track = updated.spend?.track === 'blueprint' ? 'blueprint' : 'audit';
      // Dedicated custom event for quiz completion (does NOT overlap with standard Lead events)
      trackCustomEvent('SignalHealthCheckCompleted', {
        score: finalScore,
        recommended_track: track
      });
      setMode('result');
    }
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setCurrentStep(0);
    setReportSent(false);
    setMode('quiz');
  };

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim()) return;
    setIsSendingReport(true);

    const nameParts = leadName.trim().split(/\s+/);
    const firstName = nameParts[0] || leadName.trim();
    const lastName = nameParts.slice(1).join(' ') || '-';

    const metaEventId = generateEventId('quiz');
    const customEventId = generateEventId('quiz_custom');
    const summaryText = [
      `Ad Signal Health Check Score: ${computedScore}/100`,
      `Recommended Track: ${recommendedTrack === 'audit' ? 'Lead Engine Audit (S$799)' : 'Strategic Blueprint (S$699)'}`,
      ...quizQuestions.map((q) => `${q.eyebrow}: ${answers[q.id]?.label || 'N/A'}`),
      detectedLeaks.length ? `Top Leaks: ${detectedLeaks.join(' | ')}` : 'Top Leaks: Strong baseline'
    ].join('\n');

    const payload = {
      firstName,
      lastName,
      businessName: 'Signal Health Quiz Lead',
      website: '',
      services: [recommendedTrack === 'audit' ? 'Signal Audit' : 'Blueprint'],
      monthlyRevenue: '',
      paidAdsBudget: answers.spend?.label || '',
      challenge: detectedLeaks[0] || 'Completed 2-Min Signal Health Check',
      phone: leadPhone.trim(),
      email: leadEmail.trim(),
      enquiry: summaryText,
      _honey: '',
      source: 'Signal Health Check Quiz',
      funnelType: 'signal_check',
      attribution: getAttribution(),
      meta: {
        eventId: metaEventId,
        skipStandardLead: true,
        customEventName: 'SignalHealthCheckLead',
        customEventId,
        contentName: '2-Min Ad Signal Health Check',
        fbp: getCookie('_fbp'),
        fbc: getCookie('_fbc'),
        eventSourceUrl: window.location.href
      }
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to submit quiz report');
      }

      const eventParams = {
        content_name: '2-Min Ad Signal Health Check',
        content_category: recommendedTrack === 'audit' ? 'Signal Audit' : 'Blueprint',
        score: computedScore
      };
      // Strictly fires custom SignalHealthCheckLead only — never overlaps with standard Lead events
      trackCustomEvent('SignalHealthCheckLead', eventParams, customEventId);
      setReportSent(true);
    } catch (error) {
      console.error('Quiz submission failed:', error);
      alert('Could not send your report right now. You can still proceed directly to book below.');
    } finally {
      setIsSendingReport(false);
    }
  };

  const scoreTier =
    computedScore < 50
      ? { label: 'CRITICAL SIGNAL LEAKS', color: 'text-brand-burgundy', stroke: 'stroke-brand-burgundy' }
      : computedScore < 75
        ? { label: 'MODERATE SIGNAL LEAKS', color: 'text-brand-yellow', stroke: 'stroke-brand-yellow' }
        : { label: 'STRONG FOUNDATION', color: 'text-[#16A34A]', stroke: 'stroke-[#22C55E]' };

  const activeQuestion = quizQuestions[currentStep];

  return (
    <section
      id="health-score"
      ref={ref}
      className="py-12 lg:py-20 bg-brand-offwhite text-brand-charcoal relative overflow-hidden border-b border-brand-charcoal/5"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-burgundy/5 rounded-full blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
        <AnimatePresence mode="wait">
          {mode === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
            >
              <div className="lg:col-span-7">
                <span className="block mb-4 text-xs font-mono font-bold tracking-widest text-brand-burgundy uppercase">
                  ACCOUNT CONFIGURATION HEALTH
                </span>
                <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-brand-navy mb-6 leading-tight">
                  Most lead gen ad accounts are optimizing toward the wrong signal.
                </h2>
                <p className="text-brand-charcoal/80 text-lg leading-relaxed mb-8">
                  Across the active accounts we audit, the average setup fails to feed post-click buyer outcomes back to Meta. Without closed-loop data, the algorithm optimizes for volume (cheap form clicks) rather than value (closed revenue).
                </p>
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                  <button
                    type="button"
                    onClick={() => setMode('quiz')}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-7 py-4 font-bold text-sm text-center uppercase tracking-wider shadow-md cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Take the 2-Min Signal Score Check</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center rounded-full border-2 border-brand-navy/20 text-brand-navy hover:border-brand-navy px-6 py-3.5 font-bold text-xs text-center uppercase tracking-wider transition-all"
                  >
                    Book a 15-Min Signal Check Call
                  </Link>
                </div>
                <p className="text-xs text-brand-charcoal/60 mt-4">
                  * Instant automated self-diagnostic. Full technical score is derived from our 6-layer Lead Engine Audit.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col xl:flex-row items-center justify-center gap-8 bg-brand-purewhite border border-brand-charcoal/10 rounded-3xl p-8 xl:p-10 shadow-xl shadow-brand-navy/5">
                {/* Animated Gauge */}
                <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      className="stroke-brand-charcoal/10 fill-none"
                      strokeWidth="8"
                    />
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="50"
                      className="stroke-brand-yellow fill-none"
                      strokeWidth="8"
                      strokeDasharray="314.16"
                      initial={{ pathLength: 0 }}
                      animate={controls}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-5xl font-bold text-brand-navy leading-none tracking-tight">
                      {displayScore}
                    </span>
                    <span className="text-xs font-semibold text-brand-charcoal/50 mt-1 uppercase tracking-wider">
                      / 100
                    </span>
                  </div>
                </div>

                {/* Labels */}
                <div className="space-y-3 text-center sm:text-left">
                  <div>
                    <span className="block text-xs font-mono font-bold tracking-widest text-brand-burgundy uppercase">
                      TYPICAL BASELINE SCORE
                    </span>
                    <span className="text-2xl font-display font-bold text-brand-navy">
                      Active Meta Spenders
                    </span>
                  </div>
                  <div className="text-sm text-brand-charcoal/70 leading-relaxed max-w-xs">
                    Average configuration score before Signal Loop implementation. Run our 2-minute check to estimate your own score.
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {mode === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
              className="max-w-3xl mx-auto bg-brand-purewhite rounded-3xl p-6 sm:p-10 shadow-xl border border-brand-charcoal/10"
            >
              {/* Quiz Top Bar */}
              <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-brand-charcoal/10">
                <div>
                  <span className="block font-mono text-[11px] font-bold tracking-widest text-brand-burgundy uppercase">
                    2-MIN AD SIGNAL HEALTH CHECK
                  </span>
                  <span className="text-xs text-brand-charcoal/60">
                    {activeQuestion.eyebrow}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-bold text-brand-navy whitespace-nowrap">
                    0{currentStep + 1} / 0{quizQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMode('overview')}
                    className="text-xs font-semibold text-brand-charcoal/50 hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    Exit
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-brand-charcoal/10 rounded-full overflow-hidden mb-8">
                <motion.div
                  className="h-full bg-brand-navy rounded-full"
                  initial={false}
                  animate={{ width: `${((currentStep + 1) / quizQuestions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy mb-6 leading-snug">
                {activeQuestion.question}
              </h3>

              <div className="space-y-3">
                {activeQuestion.options.map((opt) => {
                  const isSelected = answers[activeQuestion.id]?.label === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleSelectOption(activeQuestion.id, opt)}
                      className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 cursor-pointer ${
                        isSelected
                          ? 'border-brand-navy bg-brand-navy/5'
                          : 'border-brand-charcoal/10 hover:border-brand-navy/40 hover:bg-brand-offwhite/60'
                      }`}
                    >
                      <div>
                        <span className="block font-display font-bold text-base text-brand-navy">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-brand-charcoal/65 mt-1">
                          {opt.sublabel}
                        </span>
                      </div>
                      <ArrowRight className="w-5 h-5 text-brand-burgundy shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between pt-4 border-t border-brand-charcoal/10">
                {currentStep > 0 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-charcoal/60 hover:text-brand-navy transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Previous Question
                  </button>
                ) : (
                  <span className="text-xs text-brand-charcoal/50">Instant score • No account access required</span>
                )}
              </div>
            </motion.div>
          )}

          {mode === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left: Score & Detected Leaks */}
              <div className="lg:col-span-7 bg-brand-navy text-brand-offwhite rounded-3xl p-8 sm:p-10 shadow-2xl border border-white/10">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-8 border-b border-white/10">
                  <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="50" className="stroke-white/10 fill-none" strokeWidth="8" />
                      <motion.circle
                        cx="60"
                        cy="60"
                        r="50"
                        className={`${scoreTier.stroke} fill-none`}
                        strokeWidth="8"
                        strokeDasharray="314.16"
                        initial={{ pathLength: 0 }}
                        animate={controls}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-display text-4xl font-bold text-brand-purewhite leading-none">
                        {computedScore}
                      </span>
                      <span className="text-[11px] font-mono text-white/50 mt-1">/ 100</span>
                    </div>
                  </div>

                  <div className="text-center sm:text-left">
                    <span className={`inline-block font-mono text-[11px] font-bold tracking-widest uppercase mb-2 ${scoreTier.color}`}>
                      {scoreTier.label}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-brand-purewhite mb-2">
                      Your Estimated Ad Signal Score
                    </h3>
                    <p className="text-sm text-brand-offwhite/75 leading-relaxed">
                      {recommendedTrack === 'audit'
                        ? 'Your spend is high enough that signal leaks are directly taxing your Cost Per Qualified Lead. A 6-layer Lead Engine Audit will pinpoint every fix.'
                        : 'Before scaling ad spend, mapping your tracking, audience, and offer via our Strategic Blueprint prevents burning budget on bad signals.'}
                    </p>
                  </div>
                </div>

                {/* Detected Leaks */}
                <div className="mt-6 space-y-3">
                  <span className="block font-mono text-[11px] font-bold tracking-widest uppercase text-brand-yellow">
                    {detectedLeaks.length > 0 ? 'PRIORITY LEAKS DETECTED' : 'DIAGNOSTIC SUMMARY'}
                  </span>
                  {detectedLeaks.length > 0 ? (
                    detectedLeaks.map((leak, idx) => (
                      <div key={idx} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
                        <AlertTriangle className="w-4 h-4 text-brand-yellow shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm text-brand-offwhite/85 leading-relaxed">{leak}</p>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-brand-offwhite/85 leading-relaxed">
                        You already have strong fundamentals in place. A deeper Event Match Quality &amp; saturation audit can uncover incremental scaling margins.
                      </p>
                    </div>
                  )}
                </div>

                {/* Recommended Next Action */}
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link
                    to={recommendedTrack === 'audit' ? '/signal-audit#audit-form' : '/blueprint#blueprint-form'}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow text-brand-navy hover:bg-brand-purewhite transition-all px-6 py-3.5 font-bold text-xs sm:text-sm text-center uppercase tracking-wider shadow-md"
                  >
                    <span className="text-center">
                      {recommendedTrack === 'audit'
                        ? 'Book the Lead Engine Audit (S$799)'
                        : 'Get the Strategic Blueprint (S$699)'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 text-brand-offwhite hover:border-brand-yellow hover:text-brand-yellow transition-all px-5 py-3.5 text-xs text-center font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" /> Retake Check
                  </button>
                </div>
              </div>

              {/* Right: Optional Save Score / Request Quick Signal Check */}
              <div className="lg:col-span-5 bg-brand-purewhite rounded-3xl p-8 shadow-xl border border-brand-charcoal/10">
                {reportSent ? (
                  <div className="text-center py-6">
                    <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto mb-4" />
                    <h4 className="font-display text-2xl font-bold text-brand-navy mb-2">
                      Score Saved &amp; Sent!
                    </h4>
                    <p className="text-sm text-brand-charcoal/75 mb-6 leading-relaxed">
                      We’ve logged your diagnostic profile ({computedScore}/100) and our specialist will reach out with your recommended next steps.
                    </p>
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-6 py-3 text-xs font-bold uppercase tracking-wider"
                    >
                      Book a 15-Min Signal Check Call →
                    </Link>
                  </div>
                ) : (
                  <>
                    <span className="block font-mono text-[11px] font-bold tracking-widest uppercase text-brand-burgundy mb-2">
                      SAVE YOUR SCORE &amp; NEXT STEPS
                    </span>
                    <h4 className="font-display text-2xl font-bold text-brand-navy mb-2">
                      Want a 15-Min Signal Check Call?
                    </h4>
                    <p className="text-sm text-brand-charcoal/70 mb-6 leading-relaxed">
                      Drop your details below and we’ll review your {computedScore}/100 score with you on a quick 15-minute screen-share with no prep work required.
                    </p>
                    <form onSubmit={handleSendReport} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">Your Name *</label>
                        <input
                          required
                          type="text"
                          value={leadName}
                          onChange={(e) => setLeadName(e.target.value)}
                          placeholder="Full name"
                          className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-3 text-sm focus:border-brand-navy focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">Work Email *</label>
                        <input
                          required
                          type="email"
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-3 text-sm focus:border-brand-navy focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1.5">WhatsApp / Phone (Optional)</label>
                        <input
                          type="tel"
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          placeholder="+65 / international number"
                          className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-3 text-sm focus:border-brand-navy focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSendingReport}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-6 py-3.5 text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer disabled:opacity-60"
                      >
                        {isSendingReport ? 'SENDING...' : 'SEND MY SCORE & BOOK 15-MIN CALL'}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
