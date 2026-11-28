'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeIndianRupee,
  BrainCircuit,
  ChevronDown,
  Compass,
  FileText,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react'
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import SpotlightCard from '@/components/SpotlightCard'

const SAMPLE_ARCHETYPES = [
  {
    id: 'builder',
    label: 'Systems Builder',
    dossierCode: 'VK-2026-884',
    archetype: 'The Structured Technologist',
    signals: ['Aptitude: 91/100', 'Risk Tolerance: High', 'Deep Specialist'],
    topRole: 'AI Product Engineer',
    salary: '₹12L – ₹22L PA',
    day30: 'Ship one end-to-end LLM tool with latency benchmarks & public repo.',
    year5: 'Lead Applied AI Systems at a Series B+ product company.',
    radar: [
      { subject: 'Personality', score: 82, fullMark: 100 },
      { subject: 'Aptitude', score: 91, fullMark: 100 },
      { subject: 'Motivation', score: 78, fullMark: 100 },
      { subject: 'Interests', score: 88, fullMark: 100 },
      { subject: 'Behaviour', score: 74, fullMark: 100 },
    ],
  },
  {
    id: 'strategist',
    label: 'Quant Strategist',
    dossierCode: 'VK-2026-419',
    archetype: 'The Analytical Capital Allocator',
    signals: ['Aptitude: 94/100', 'Decisiveness: High', 'Quant Focus'],
    topRole: 'Quantitative Risk Analyst',
    salary: '₹14L – ₹26L PA',
    day30: 'Backtest a factor portfolio in Python & document drawdown metrics.',
    year5: 'Portfolio Strategist managing systematic mid-cap mandates.',
    radar: [
      { subject: 'Personality', score: 76, fullMark: 100 },
      { subject: 'Aptitude', score: 94, fullMark: 100 },
      { subject: 'Motivation', score: 89, fullMark: 100 },
      { subject: 'Interests', score: 84, fullMark: 100 },
      { subject: 'Behaviour', score: 81, fullMark: 100 },
    ],
  },
  {
    id: 'architect',
    label: 'Policy Architect',
    dossierCode: 'VK-2026-732',
    archetype: 'The Civic Systems Thinker',
    signals: ['Motivation: 92/100', 'Empathy: High', 'Policy & Law'],
    topRole: 'Tech Policy & Governance Fellow',
    salary: '₹9L – ₹16L PA',
    day30: 'Publish a 1,500-word brief on India AI governance & DPDP compliance.',
    year5: 'Director of Digital Public Infrastructure Strategy.',
    radar: [
      { subject: 'Personality', score: 87, fullMark: 100 },
      { subject: 'Aptitude', score: 79, fullMark: 100 },
      { subject: 'Motivation', score: 92, fullMark: 100 },
      { subject: 'Interests', score: 85, fullMark: 100 },
      { subject: 'Behaviour', score: 88, fullMark: 100 },
    ],
  },
]

const METHODOLOGY = [
  {
    icon: Layers,
    eyebrow: '01 · Signal Normalization',
    title: '60-Point Psychometric Matrix',
    description:
      'Captures personality traits, career interests, cognitive aptitude, motivators, and behavioural habits — including reverse-scored procrastination detection.',
  },
  {
    icon: BrainCircuit,
    eyebrow: '02 · Clinical AI Reasoning',
    title: 'Zero Barnum Fluff',
    description:
      'Every claim in your executive summary is forced by schema rules to cite your exact Likert scores, risk tolerance, and open-ended responses.',
  },
  {
    icon: Target,
    eyebrow: '03 · Execution Horizon',
    title: '30-Day to 5-Year Roadmap',
    description:
      'Translates trait combinations into specific Indian-market job titles, realistic INR bands, skill checklists, and milestone-driven yearly plans.',
  },
]

const FAQS = [
  {
    q: 'How long does the Vektor AI assessment take?',
    a: 'Most students complete all 60 questions in 12 to 15 minutes. Progress is saved locally as you go, and you can jump between sections at any time.',
  },
  {
    q: 'How is this different from generic personality tests?',
    a: 'Generic tests hand you a 4-letter label. Vektor AI combines 60 scored dimensions with structured LLM reasoning to output falsifiable insights, blind spots, and a 5-year execution plan.',
  },
  {
    q: 'Can I revisit or export my report later?',
    a: 'Yes. Every completed assessment gets a permanent shareable URL (/result?id=...), a one-click A4 PDF export, and can be retrieved anytime on the Lookup Report page by email.',
  },
  {
    q: 'Is my data stored securely?',
    a: 'Your responses are persisted server-side in PostgreSQL via Supabase solely to generate and retrieve your roadmap.',
  },
]

export default function HomePage() {
  const [selectedId, setSelectedId] = useState('builder')
  const [openFaq, setOpenFaq] = useState(0)

  const activeSample =
    SAMPLE_ARCHETYPES.find((item) => item.id === selectedId) || SAMPLE_ARCHETYPES[0]

  return (
    <div className="bg-[#FAF8F4] text-[#1C1917]">
      {/* EDITORIAL SPLIT HERO + LIVE DOSSIER CARD */}
      <section className="relative overflow-hidden border-b border-stone-200/80 pt-24 pb-12 sm:pt-32 sm:pb-24">
        {/* Subtle architectural grid-paper backdrop */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #E7E5E4 1px, transparent 1px), linear-gradient(to bottom, #E7E5E4 1px, transparent 1px)',
            backgroundSize: '42px 42px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 animate-pulse-aura bg-[radial-gradient(circle_at_top_right,rgba(6,95,70,0.12),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(180,83,9,0.09),transparent_42%)]" />

        <div className="container relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 sm:gap-10 lg:gap-12 lg:grid-cols-[1.02fr_0.98fr]">
            {/* Left Editorial Column */}
            <div className="min-w-0 space-y-6 sm:space-y-7 animate-spring-in">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white/80 px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide text-[#065F46] shadow-sm backdrop-blur-sm">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#059669] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#059669]" />
                </span>
                Vektor Engine · 60 Psychometric Signals
              </div>

              <h1 className="font-serif text-[2rem] leading-[1.08] font-medium tracking-tight text-[#1C1917] sm:text-5xl lg:text-[3.6rem]">
                Architect your next five years with{' '}
                <span className="italic text-[#065F46] underline decoration-amber-600/35 decoration-2 underline-offset-4 sm:underline-offset-8">
                  clinical clarity.
                </span>
              </h1>

              <p className="max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-stone-600">
                Vektor AI maps your personality, aptitude, motivators, and behavioural blind spots into an evidence-cited career dossier tailored to the Indian &amp; global job market.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-3.5">
                <Button
                  asChild
                  className="group h-12 w-full sm:w-auto rounded-full bg-[#065F46] px-6 sm:px-7 text-sm font-semibold text-[#FAF8F4] shadow-md shadow-emerald-950/10 hover:bg-[#064E3B] transition-all duration-200 hover:-translate-y-0.5"
                >
                  <Link href="/assessment" className="inline-flex items-center justify-center gap-2">
                    Start 60-Point Assessment
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  className="h-12 w-full sm:w-auto rounded-full border-stone-300 bg-white/90 px-6 text-sm font-semibold text-[#1C1917] hover:border-[#065F46] hover:bg-white hover:text-[#065F46] transition-all"
                >
                  <Link href="/history" className="inline-flex items-center justify-center gap-2">
                    Lookup Saved Report
                    <ArrowUpRight className="h-4 w-4 text-stone-500" />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-stone-200/90 pt-6 sm:grid-cols-4">
                {[
                  { value: '60', label: 'Dimensions' },
                  { value: '5 Yrs', label: 'Execution Plan' },
                  { value: '~15m', label: 'Completion' },
                  { value: 'A4 PDF', label: 'Instant Export' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-serif text-2xl font-semibold text-[#1C1917]">{stat.value}</p>
                    <p className="text-xs font-medium text-stone-500">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Live Dossier Card */}
            <div className="relative min-w-0 animate-spring-in" style={{ animationDelay: '120ms' }}>
              <div className="pointer-events-none absolute -inset-1.5 sm:-inset-3 rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-tr from-[#065F46]/15 via-transparent to-[#B45309]/15 blur-xl animate-pulse-aura" />
              <div className="relative lg:animate-float-slow rounded-3xl sm:rounded-[2rem] border border-stone-200/90 bg-white p-4 sm:p-7 shadow-[0_24px_70px_-15px_rgba(28,25,23,0.14)]">
                {/* Dossier Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B45309]">
                        Sample Dossier
                      </span>
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] text-stone-500">
                        {activeSample.dossierCode}
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                      {activeSample.archetype}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 px-3 py-1 text-xs font-semibold text-[#065F46]">
                    <Compass className="h-3.5 w-3.5" />
                    Interactive
                  </span>
                </div>

                {/* Archetype Switcher with Sliding Pill */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {SAMPLE_ARCHETYPES.map((item) => {
                    const isActive = item.id === activeSample.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                          isActive
                            ? 'text-[#FAF8F4]'
                            : 'border border-stone-200 bg-[#FAF8F4] text-stone-600 hover:border-stone-300 hover:text-[#1C1917]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sample-archetype-pill"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="absolute inset-0 rounded-full bg-[#1C1917] shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Signal Pills */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {activeSample.signals.map((sig) => (
                    <span
                      key={sig}
                      className="rounded-md bg-[#F3EFE6] px-2 py-0.5 text-[11px] font-medium text-stone-700"
                    >
                      {sig}
                    </span>
                  ))}
                </div>

                {/* Radar Chart */}
                <div className="mt-2 h-52 sm:h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="65%" data={activeSample.radar}>
                      <PolarGrid stroke="#E7E5E4" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: '#57534E', fontSize: 10, fontWeight: 600 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FAF8F4',
                          borderColor: '#E7E5E4',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Radar
                        name="Score"
                        dataKey="score"
                        stroke="#065F46"
                        strokeWidth={2}
                        fill="#065F46"
                        fillOpacity={0.2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                {/* Bottom Dossier Strip */}
                <div
                  key={activeSample.id}
                  className="mt-2 space-y-2.5 rounded-2xl border border-stone-200/80 bg-[#FAF8F4] p-4 text-xs animate-in fade-in slide-in-from-bottom-2 duration-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-stone-500">Top Career Match</span>
                    <span className="font-bold text-[#065F46]">
                      {activeSample.topRole} · {activeSample.salary}
                    </span>
                  </div>
                  <div className="border-t border-stone-200/80 pt-2">
                    <span className="font-semibold text-[#B45309]">Next 30 Days: </span>
                    <span className="text-stone-700">{activeSample.day30}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#1C1917]">Year 5 Milestone: </span>
                    <span className="text-stone-700">{activeSample.year5}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANIMATED SIGNAL TICKER */}
      <div className="overflow-hidden border-b border-stone-200/80 bg-[#1C1917] py-3 text-xs font-medium text-stone-300">
        <div className="animate-marquee items-center gap-8 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              {[
                '60 Psychometric Signals',
                'Reverse-Scored Procrastination Audit',
                '5-Axis Radar Architecture',
                'INR Salary Band Mapping',
                '30 & 90-Day Sprint Checklist',
                'Year 1–5 Execution Roadmap',
                'Instant Vector A4 PDF',
              ].map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* METHODOLOGY */}
      <section id="methodology" className="scroll-mt-24 py-14 sm:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">
              Methodology
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
              Built like a diagnostic lab, not a horoscope.
            </h2>
            <p className="text-base text-stone-600">
              Every recommendation is grounded in normalized trait scores, behavioural risk flags, and structured LLM synthesis.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {METHODOLOGY.map(({ icon: Icon, eyebrow, title, description }, idx) => (
              <SpotlightCard key={title} delay={idx * 0.08} className="p-7">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3EFE6] text-[#065F46] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-[#065F46] group-hover:text-[#FAF8F4]">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#B45309]">
                  {eyebrow}
                </p>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{description}</p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* DELIVERABLES BENTO GRID */}
      <section id="deliverables" className="scroll-mt-24 border-y border-stone-200/80 bg-[#F3EFE6]/55 py-14 sm:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#065F46]">
                Deliverables
              </p>
              <h2 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
                Everything inside your Vektor Dossier.
              </h2>
              <p className="text-base text-stone-600">
                Every completed diagnostic generates an interactive, persisted career dossier ready for sharing or A4 PDF export.
              </p>
            </div>

            <Link
              href="/assessment"
              className="group inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3 self-start rounded-2xl border border-stone-300/90 bg-white px-4 py-3 text-sm font-semibold text-[#1C1917] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#065F46] hover:text-[#065F46]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#065F46]">
                <FileText className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                  100% Free
                </p>
                <p className="text-xs font-semibold">Generate Your Dossier</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#065F46]" />
            </Link>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Activity,
                tag: 'Visual Profile',
                title: '5-Axis Psychometric Radar',
                desc: 'Normalized 0–100 scores across Personality, Aptitude, Motivation, Interests, and Behavioural Tendencies.',
              },
              {
                icon: BadgeIndianRupee,
                tag: 'Market Fit',
                title: 'Role Matches & INR Bands',
                desc: 'Specific job titles matched to your strongest interest signals with realistic Indian starting salary ranges.',
              },
              {
                icon: TrendingUp,
                tag: 'Long Horizon',
                title: 'Interactive 5-Year Timeline',
                desc: 'Year-by-year milestones from Year 1 foundation to Year 5 leadership modelled on your stated role model.',
              },
              {
                icon: Timer,
                tag: 'Execution',
                title: '30 & 90-Day Skill Checklist',
                desc: 'Interactive sprint checklist persisted per dossier so you can track immediate credentials and deliverables.',
              },
              {
                icon: AlertTriangle,
                tag: 'Risk Audit',
                title: 'Operational Blind Spots',
                desc: 'Flags reverse-scored procrastination risks and behavioural friction points before they derail your plan.',
              },
              {
                icon: Globe,
                tag: 'Mobility',
                title: 'India vs. Abroad Routing',
                desc: 'Tailored domestic vs. international pathway guidance calibrated to your Q60 reflection and global ambition.',
              },
            ].map(({ icon: Icon, tag, title, desc }, idx) => (
              <SpotlightCard key={title} delay={idx * 0.06} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3EFE6] text-[#065F46] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-[#065F46] group-hover:text-[#FAF8F4]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    {tag}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-[#1C1917]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{desc}</p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* SPLIT EDITORIAL FAQ */}
      <section id="faq" className="scroll-mt-24 py-14 sm:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
            {/* Left Sticky Intro */}
            <div className="space-y-5 lg:sticky lg:top-28">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">FAQ</p>
              <h2 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
                Common Questions, Direct Answers.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-stone-600">
                Everything you need to know about the 60-point diagnostic, data storage, and retrieving your dossier later.
              </p>

              <div className="rounded-3xl border border-stone-200/90 bg-[#F3EFE6]/70 p-5 space-y-3">
                <p className="text-xs font-semibold text-[#1C1917]">
                  Already completed an assessment?
                </p>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Reopen your saved roadmap anytime using the email you submitted.
                </p>
                <Link
                  href="/history"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#065F46] hover:underline underline-offset-4"
                >
                  Open Dossier Archive
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Numbered Accordion */}
            <div className="space-y-3.5">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx
                const num = String(idx + 1).padStart(2, '0')
                return (
                  <div
                    key={faq.q}
                    className={`rounded-3xl border bg-white transition-all duration-200 ${
                      isOpen
                        ? 'border-[#065F46]/50 shadow-sm'
                        : 'border-stone-200/90 hover:border-stone-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5 text-left"
                    >
                      <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold shrink-0 ${
                            isOpen ? 'text-[#065F46]' : 'text-[#B45309]'
                          }`}
                        >
                          {num}
                        </span>
                        <span className="text-sm font-semibold text-[#1C1917] sm:text-base">
                          {faq.q}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#065F46]' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-stone-100 px-4 pb-4 pt-3 sm:px-6 sm:pb-5 sm:pt-3.5 sm:pl-[3.25rem] text-sm leading-relaxed text-stone-600">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pb-14 sm:pb-20">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#1C1917] px-5 py-10 text-center text-[#FAF8F4] sm:px-14 sm:py-16">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Ready in ~15 minutes
            </div>
            <h2 className="mt-5 font-serif text-2xl font-medium tracking-tight sm:text-3xl lg:text-4xl">
              Map your trajectory before your next semester or job search.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              Answer 60 calibrated questions and receive your personalized Vektor AI career dossier.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Button
                asChild
                className="h-12 rounded-full bg-[#059669] px-8 text-sm font-semibold text-white hover:bg-[#047857] transition-all"
              >
                <Link href="/assessment" className="inline-flex items-center gap-2">
                  Begin Assessment
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
