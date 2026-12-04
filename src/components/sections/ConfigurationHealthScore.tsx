import { useEffect, useState, useRef } from 'react';
import { motion, useAnimation, useInView, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, AlertTriangle, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackCustomEvent, getCookie, generateEventId } from '../../lib/metaPixel';
import { getAttribution } from '../../lib/attribution';

interface ConfigurationHealthScoreProps {
  defaultOpenQuiz?: boolean;
}

type Severity = 'filter' | 'strong' | 'ok' | 'weak' | 'critical';

type QuizOption = {
  label: string;
  points: number;
  severity: Severity;
  leak?: string;
  track?: 'audit' | 'blueprint';
};

type QuizQuestion = {
  id: string;
  eyebrow: string;
  question: string;
  scored: boolean;
  options: QuizOption[];
};

const quizQuestions: QuizQuestion[] = [
  {
    id: 'spend',
    eyebrow: '01 / MONTHLY SPEND',
    question: 'How much do you spend on Meta ads each month?',
    scored: false,
    options: [
      { label: 'Not running ads yet', points: 0, severity: 'filter', track: 'blueprint' },
      { label: 'Under S$2,000', points: 0, severity: 'filter', track: 'blueprint' },
      { label: 'S$2,000 to S$5,000', points: 0, severity: 'filter', track: 'audit' },
      { label: 'S$5,000 to S$15,000', points: 0, severity: 'filter', track: 'audit' },
      { label: 'Over S$15,000', points: 0, severity: 'filter', track: 'audit' }
    ]
  },
  {
    id: 'responseSpeed',
    eyebrow: '02 / SPEED TO LEAD',
    question: 'When a new lead comes in, how fast does someone reply?',
    scored: true,
    options: [
      { label: 'Within 5 minutes', points: 20, severity: 'strong' },
      {
        label: 'Within an hour',
        points: 10,
        severity: 'weak',
        leak: 'Replying within an hour still gives warm prospects time to lose interest or book with a faster competitor.'
      },
      {
        label: 'A few hours or longer',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Waiting a few hours or longer to reply kills close rates, even when your ads bring in qualified people.'
      },
      {
        label: 'Not sure',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Not tracking lead response speed usually means warm enquiries are going cold before anyone follows up.'
      }
    ]
  },
  {
    id: 'cplTrend',
    eyebrow: '03 / COST PER LEAD TREND',
    question: 'Over the last 3 months, your cost per lead has been:',
    scored: true,
    options: [
      {
        label: 'Going up',
        points: 10,
        severity: 'weak',
        leak: 'A rising cost per lead over 3 months points to audience saturation, creative fatigue, or weak conversion signals.'
      },
      { label: 'About the same', points: 15, severity: 'ok' },
      { label: 'Going down', points: 20, severity: 'strong' },
      {
        label: 'Not sure',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Not tracking your 3-month CPL trend allows silent cost creep to eat into your margins.'
      }
    ]
  },
  {
    id: 'creativeFreshness',
    eyebrow: '04 / CREATIVE VELOCITY',
    question: 'When did you last launch a new ad? Not an edit, a new one.',
    scored: true,
    options: [
      { label: 'In the last 30 days', points: 20, severity: 'strong' },
      {
        label: '1 to 3 months ago',
        points: 10,
        severity: 'weak',
        leak: 'Going 1 to 3 months without launching a genuinely new ad lets frequency climb and engagement drop.'
      },
      {
        label: 'Over 3 months ago',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Running the same ads for over 3 months creates heavy fatigue and drives up cost per lead.'
      },
      {
        label: 'Not sure',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Without a steady schedule for launching new ads, Meta keeps pushing tired creatives to the same people.'
      }
    ]
  },
  {
    id: 'customerCost',
    eyebrow: '05 / ACQUISITION ECONOMICS',
    question: 'Do you know what one paying customer from Meta costs you?',
    scored: true,
    options: [
      {
        label: 'No idea',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Without knowing your cost per paying customer, you cannot tell which ads make money and which waste budget.'
      },
      {
        label: 'I know my cost per lead, not per customer',
        points: 10,
        severity: 'weak',
        leak: 'Tracking only cost per lead rewards cheap form fills instead of ads that bring in paying buyers.'
      },
      { label: 'Yes, I know my cost per customer', points: 20, severity: 'strong' }
    ]
  },
  {
    id: 'metaFeedback',
    eyebrow: '06 / CLOSED-LOOP SIGNAL',
    question: 'When a Meta lead becomes a paying customer, does Meta find out?',
    scored: true,
    options: [
      {
        label: 'No, Meta only knows a form was filled or a chat started',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Meta only sees forms or chats, so the algorithm keeps optimizing for browsers instead of paying buyers.'
      },
      {
        label: 'We track it in a sheet or CRM, but Meta never sees it',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: Your sheet or CRM has buyer data that Meta never receives, padding your pipeline with dead leads.'
      },
      { label: "Yes, it's sent back to Meta automatically", points: 20, severity: 'strong' },
      {
        label: 'Not sure',
        points: 0,
        severity: 'critical',
        leak: 'Critical leak: If you are not sure whether sales sync back to Meta, your account is almost certainly optimizing on clicks alone.'
      }
    ]
  }
];

function calculateSignalScore(answerMap: Record<string, QuizOption>) {
  const scoredAnswers = quizQuestions
    .filter((q) => q.scored)
    .map((q) => answerMap[q.id])
    .filter((opt): opt is QuizOption => Boolean(opt));

  const rawPoints = scoredAnswers.reduce((sum, opt) => sum + opt.points, 0);
  const criticalCount = scoredAnswers.filter((opt) => opt.severity === 'critical').length;
  const weakCount = scoredAnswers.filter((opt) => opt.severity === 'weak').length;

  let cap = 100;
  if (criticalCount >= 3) cap = 29;
  else if (criticalCount === 2) cap = 39;
  else if (criticalCount === 1) cap = 59;

  const finalScore = Math.min(rawPoints, cap);

  return {
    rawPoints,
    finalScore,
    criticalCount,
    weakCount,
    wasCapped: rawPoints > cap,
    cap
  };
}

export default function ConfigurationHealthScore({ defaultOpenQuiz = false }: ConfigurationHealthScoreProps) {
  const [score, setScore] = useState(0);
  const [mode, setMode] = useState<'overview' | 'quiz' | 'result'>(defaultOpenQuiz ? 'quiz' : 'overview');
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizOption>>({});

  // Optional report capture state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [isSendingReport, setIsSendingReport] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const controls = useAnimation();

  const scoreSummary = calculateSignalScore(answers);
  const computedScore = scoreSummary.finalScore;
  const recommendedTrack = answers.spend?.track === 'blueprint' ? 'blueprint' : 'audit';
  const isPerfectScore = computedScore === 100 && scoreSummary.criticalCount === 0 && scoreSummary.weakCount === 0;

  // Show critical leaks first, then weak leaks (up to 4)
  const detectedLeaks = quizQuestions
    .filter((q) => q.scored)
    .map((q) => answers[q.id])
    .filter((opt): opt is QuizOption => Boolean(opt?.leak))
    .sort((a, b) => (a.severity === 'critical' ? -1 : 1) - (b.severity === 'critical' ? -1 : 1))
    .slice(0, 4);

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
      const result = calculateSignalScore(updated);
      const track = updated.spend?.track === 'blueprint' ? 'blueprint' : 'audit';
      // Dedicated custom event for quiz completion (does not overlap with standard Lead events)
      trackCustomEvent('SignalHealthCheckCompleted', {
        score: result.finalScore,
        critical_leaks: result.criticalCount,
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
      `Ad Signal Health Check Score: ${computedScore}/100 (Raw: ${scoreSummary.rawPoints}/100, Critical Leaks: ${scoreSummary.criticalCount})`,
      `Recommended Track: ${recommendedTrack === 'audit' ? 'Lead Engine Audit (S$799)' : 'Strategic Blueprint (S$699)'}`,
      ...quizQuestions.map((q) => `${q.eyebrow}: ${answers[q.id]?.label || 'N/A'}`),
      detectedLeaks.length
        ? `Detected Leaks: ${detectedLeaks.map((l) => l.leak).join(' | ')}`
        : 'No leaks found on surface check.'
    ].join('\n');

    const payload = {
      firstName,
      lastName,
      businessName: 'Signal Health Quiz Lead',
      website: 'N/A',
      services: [recommendedTrack === 'audit' ? 'Signal Audit' : 'Blueprint'],
      monthlyRevenue: 'Not specified',
      paidAdsBudget: answers.spend?.label || 'Not specified',
      challenge: detectedLeaks[0]?.leak || '100/100 score: looking at where to grow next',
      phone: leadPhone.trim() || 'Not provided',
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
        score: computedScore,
        critical_leaks: scoreSummary.criticalCount
      };
      // Strictly fires custom SignalHealthCheckLead only (never overlaps with standard Lead events)
      trackCustomEvent('SignalHealthCheckLead', eventParams, customEventId);
      setReportSent(true);
    } catch (error) {
      console.error('Quiz submission failed:', error);
      alert('Could not send your report right now. You can still proceed directly to book below.');
    } finally {
      setIsSendingReport(false);
    }
  };

  const scoreTier = isPerfectScore
    ? { label: 'NO LEAKS FOUND', color: 'text-[#4ADE80]', stroke: 'stroke-[#22C55E]' }
    : scoreSummary.criticalCount >= 2 || computedScore < 40
      ? { label: 'CRITICAL SIGNAL LEAKS', color: 'text-red-400', stroke: 'stroke-brand-burgundy' }
      : computedScore < 75
        ? { label: 'SIGNAL LEAKS DETECTED', color: 'text-brand-yellow', stroke: 'stroke-brand-yellow' }
        : { label: 'STRONG BASELINE', color: 'text-[#4ADE80]', stroke: 'stroke-[#22C55E]' };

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
                  {!defaultOpenQuiz && (
                    <button
                      type="button"
                      onClick={() => setMode('overview')}
                      className="text-xs font-semibold text-brand-charcoal/50 hover:text-brand-navy transition-colors cursor-pointer"
                    >
                      Exit
                    </button>
                  )}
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
                      <span className="block font-display font-bold text-base text-brand-navy">
                        {opt.label}
                      </span>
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
                  <span className="text-xs text-brand-charcoal/50">Instant score. No ad account access required.</span>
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
              {/* Left: Score & Diagnostic Breakdown */}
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
                      BASED ON YOUR ANSWERS · {scoreTier.label}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-brand-purewhite mb-2">
                      {isPerfectScore
                        ? '100/100. No leaks found.'
                        : `${computedScore}/100. Your Ad Signal Score.`}
                    </h3>
                    <p className="text-sm text-brand-offwhite/80 leading-relaxed">
                      {isPerfectScore
                        ? 'You reply to leads within 5 minutes. Your costs are going down. You launch new ads every month. You know what a paying customer costs. And Meta hears about every sale.'
                        : scoreSummary.criticalCount > 0
                          ? `We flagged ${scoreSummary.criticalCount} critical ${scoreSummary.criticalCount === 1 ? 'leak' : 'leaks'} in your setup${scoreSummary.wasCapped ? ` (capping your score at ${scoreSummary.cap}/100)` : ''}. Fixing these foundation breaks directly improves buyer quality.`
                          : recommendedTrack === 'audit'
                            ? 'Your spend is high enough that even moderate leaks quietly raise your Cost Per Qualified Lead. A 6-layer Lead Engine Audit pinpoints every fix.'
                            : 'Before scaling ad spend, mapping your tracking, audience, and offer via our Strategic Blueprint prevents burning budget on bad signals.'}
                    </p>
                  </div>
                </div>

                {/* Perfect 100/100 View vs Leaks View */}
                {isPerfectScore ? (
                  <div className="mt-6 space-y-5">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                      <span className="block font-mono text-[11px] font-bold tracking-widest uppercase text-brand-yellow mb-2">
                        WHAT THIS CHECK CAN&apos;T SEE
                      </span>
                      <p className="text-xs sm:text-sm text-brand-offwhite/80 mb-3 leading-relaxed">
                        These 5 scored questions cover what you can see from the outside. Three things only show up inside your ad account:
                      </p>
                      <ul className="space-y-2 text-xs sm:text-sm text-brand-offwhite/90">
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-brand-yellow shrink-0 mt-0.5" />
                          <span>Whether Meta can actually match your leads to real people</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-brand-yellow shrink-0 mt-0.5" />
                          <span>Whether your budget is spread too thin for Meta to learn</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-brand-yellow shrink-0 mt-0.5" />
                          <span>How much of your target audience you&apos;ve already reached</span>
                        </li>
                      </ul>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                      <p className="text-sm font-bold text-brand-purewhite mb-1">
                        Your next limit is probably growth, not leaks.
                      </p>
                      <p className="text-xs sm:text-sm text-brand-offwhite/75 leading-relaxed">
                        In a tight market, a well-run account usually hits a ceiling when it tries to spend more.
                      </p>
                    </div>

                    <div className="pt-2 space-y-3">
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Link
                          to="/contact"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow text-brand-navy hover:bg-brand-purewhite transition-all px-6 py-3.5 font-bold text-xs sm:text-sm text-center uppercase tracking-wider shadow-md"
                        >
                          <span className="text-center">Book a 15 Minute Call: Where to Grow Next</span>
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
                      <p className="text-xs text-brand-offwhite/70 text-center sm:text-left">
                        Or check your setup works the way you think:{' '}
                        <Link
                          to={recommendedTrack === 'audit' ? '/signal-audit#audit-form' : '/blueprint#blueprint-form'}
                          className="text-brand-yellow font-semibold hover:underline"
                        >
                          {recommendedTrack === 'audit'
                            ? 'Lead Engine Audit, S$799'
                            : 'Strategic Blueprint, S$699'}
                        </Link>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mt-6 space-y-3">
                      <span className="block font-mono text-[11px] font-bold tracking-widest uppercase text-brand-yellow">
                        {detectedLeaks.length > 0 ? 'PRIORITY LEAKS DETECTED' : 'DIAGNOSTIC SUMMARY'}
                      </span>
                      {detectedLeaks.length > 0 ? (
                        detectedLeaks.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
                            <AlertTriangle
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                item.severity === 'critical' ? 'text-red-400' : 'text-brand-yellow'
                              }`}
                            />
                            <p className="text-xs sm:text-sm text-brand-offwhite/85 leading-relaxed">{item.leak}</p>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
                          <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                          <p className="text-xs sm:text-sm text-brand-offwhite/85 leading-relaxed">
                            Your surface metrics look solid. An inside-account Event Match Quality and saturation check can verify whether Meta is matching leads accurately.
                          </p>
                        </div>
                      )}
                    </div>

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
                  </>
                )}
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
                      We&apos;ve logged your diagnostic profile ({computedScore}/100) and our specialist will reach out with your recommended next steps.
                    </p>
                    <Link
                      to="/contact"
                      className="inline-flex items-center justify-center rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-6 py-3 text-xs text-center font-bold uppercase tracking-wider"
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
                      {isPerfectScore
                        ? 'Book a 15-Min Call: Where to Grow Next'
                        : 'Want a 15-Min Signal Check Call?'}
                    </h4>
                    <p className="text-sm text-brand-charcoal/70 mb-6 leading-relaxed">
                      Drop your details below and we&apos;ll review your {computedScore}/100 score with you on a quick 15-minute screen-share with no prep work required.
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
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-6 py-3.5 text-xs text-center font-bold uppercase tracking-wider shadow-sm cursor-pointer disabled:opacity-60"
                      >
                        {isSendingReport ? 'SENDING...' : 'SEND MY SCORE & BOOK 15-MIN CALL'}
                        <ArrowRight className="w-4 h-4 shrink-0" />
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
