'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  BadgeIndianRupee,
  BrainCircuit,
  Compass,
  Lightbulb,
  Network,
  Sparkles,
  Target,
  Loader2,
  BookOpen,
  TrendingUp,
  Timer,
  Activity,
  Globe,
  AlertTriangle,
  CheckCircle2,
  Circle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card'
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
const hasRealAiAnalysis = (analysis) =>
  Boolean(
    analysis?.user_archetype &&
    analysis?.executive_summary &&
    Array.isArray(analysis?.top_career_matches)
  )

const parseExecutiveSummary = (raw) => {
  if (!raw) return []
  if (typeof raw === 'string')
    return raw.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  if (typeof raw === 'object') return Object.values(raw).filter(Boolean)
  return []
}

const safeText = (val) => {
  if (!val) return null
  if (typeof val === 'string') return val
  if (typeof val === 'object') return Object.values(val).filter(Boolean).join(' — ')
  return String(val)
}

// ─────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────
const SectionHeading = ({ icon: Icon, title, subtitle, isPdfMode }) => (
  <div className={`flex items-center gap-3 ${isPdfMode ? 'mb-3' : 'mb-5'}`}>
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C1917] text-amber-400 shrink-0">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <h2 className={`font-serif font-medium text-[#1C1917] ${isPdfMode ? 'text-lg' : 'text-2xl'}`}>
        {title}
      </h2>
      {subtitle && <p className="text-xs sm:text-sm text-stone-500">{subtitle}</p>}
    </div>
  </div>
)

const BlindSpotItem = ({ text, isSevere }) => (
  <li className="flex gap-3 pb-2.5 last:pb-0">
    <span className="mt-1 shrink-0">
      {isSevere
        ? <AlertTriangle className="h-4 w-4 text-red-600" />
        : <span className="mt-1.5 block h-1.5 w-1.5 rounded-full bg-[#B45309]" />}
    </span>
    <span className={`text-sm leading-relaxed ${isSevere ? 'text-red-700 font-semibold' : 'text-stone-700'}`}>
      {text}
    </span>
  </li>
)

const LoadingView = ({ analyzing }) => (
  <div className="flex min-h-[65vh] flex-col items-center justify-center p-8 text-center">
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-950/5 border border-emerald-900/15">
      <BrainCircuit className="h-10 w-10 text-[#065F46] animate-pulse" />
    </div>
    <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
      {analyzing ? 'Architecting Your 5-Year Dossier...' : 'Loading Your Dossier...'}
    </h1>
    <p className="mt-2 text-sm text-stone-500 max-w-md">
      {analyzing
        ? 'Vektor AI is synthesizing 60 psychometric signals. This usually takes a few seconds — please do not refresh.'
        : 'Fetching your stored psychometric report...'}
    </p>
    <div className="mt-6 flex items-center gap-2 rounded-full bg-[#F3EFE6] px-4 py-2 text-xs font-semibold text-[#065F46]">
      <Loader2 className="h-3.5 w-3.5 animate-spin" />
      {analyzing ? 'AI Synthesis Running' : 'Retrieving Data'}
    </div>
  </div>
)

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
const ResultDashboardReal = ({ assessmentId, onReady, isPdfMode }) => {
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [assessment, setAssessment] = useState(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [activeYearIdx, setActiveYearIdx] = useState(0)
  const [checkedTasks, setCheckedTasks] = useState({})

  useEffect(() => {
    if (!assessmentId) return
    try {
      const saved = window.localStorage.getItem(`vektor_checklist_${assessmentId}`)
      if (saved) setCheckedTasks(JSON.parse(saved))
    } catch {
      // ignore storage errors
    }
  }, [assessmentId])

  const toggleTask = (key) => {
    setCheckedTasks((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        window.localStorage.setItem(`vektor_checklist_${assessmentId}`, JSON.stringify(next))
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  useEffect(() => {
    const loadResult = async () => {
      if (!assessmentId) {
        setError('No assessment ID found.')
        setLoading(false)
        return
      }
      try {
        const response = await fetch(`/api/results/${assessmentId}`)
        const data = await response.json()

        if (!response.ok) throw new Error(data?.error || 'Failed to load dashboard')

        const currentAssessment = data?.assessment

        if (hasRealAiAnalysis(currentAssessment?.ai_analysis)) {
          setAssessment(currentAssessment)
          setLoading(false)
        } else {
          setAnalyzing(true)
          const roadmapResponse = await fetch('/api/generate-roadmap', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ assessmentId }),
          })
          let roadmapData = {}
          try {
            roadmapData = JSON.parse(await roadmapResponse.text())
          } catch {
            throw new Error("The AI took too long. Please click 'Retake' to resume.")
          }
          if (!roadmapResponse.ok) throw new Error(roadmapData?.error || 'AI generation failed')
          setAssessment(roadmapData?.assessment)
          setAnalyzing(false)
          setLoading(false)
        }
      } catch (err) {
        setError(err.message)
        setLoading(false)
        setAnalyzing(false)
      }
    }
    loadResult()
  }, [assessmentId])

  useEffect(() => {
    if (!loading && !analyzing && !error && assessment) {
      if (onReady) onReady(assessment)
    }
  }, [loading, analyzing, error, assessment, onReady])

  const studentName = useMemo(
    () => assessment?.users?.name || assessment?.user?.name || 'Student',
    [assessment]
  )
  const analysis = assessment?.ai_analysis || {}
  const profile = analysis?.psychometric_profile || {}
  const roadmap = analysis?.five_year_roadmap || {}
  const immediateAction = analysis?.immediate_action_plan || {}
  const executiveSummaryParagraphs = parseExecutiveSummary(analysis?.executive_summary)

  const rawScores = analysis?.radar_chart_scores || {}
  const chartData = [
    { subject: 'Personality', score: Number(rawScores['Personality']) || 0, fullMark: 100 },
    { subject: 'Aptitude', score: Number(rawScores['Aptitude']) || 0, fullMark: 100 },
    { subject: 'Motivation', score: Number(rawScores['Motivation']) || 0, fullMark: 100 },
    { subject: 'Interests', score: Number(rawScores['Career Interests']) || 0, fullMark: 100 },
    { subject: 'Behaviour', score: Number(rawScores['Behavioural Tendencies']) || 0, fullMark: 100 },
  ]

  const blindSpots = (analysis?.potential_blind_spots || []).map((spot) => ({
    text: safeText(spot),
    isSevere: safeText(spot)?.toUpperCase().includes('SEVERE'),
  }))

  const roadmapSteps = [
    { label: 'Year 1', title: 'Foundation & Skill Launch', key: 'year_1', icon: Target, color: 'bg-[#065F46]' },
    { label: 'Year 2', title: 'Skill Application & Execution', key: 'year_2', icon: BookOpen, color: 'bg-[#059669]' },
    { label: 'Year 3', title: 'Market Acceleration', key: 'year_3', icon: Sparkles, color: 'bg-[#B45309]' },
    { label: 'Year 4', title: 'Strategic Positioning', key: 'year_4', icon: TrendingUp, color: 'bg-[#D97706]' },
    { label: 'Year 5', title: 'Leadership & Mastery', key: 'year_5', icon: Network, color: 'bg-[#1C1917]' },
  ]
    .map((s) => ({
      ...s,
      data: roadmap?.[s.key] || roadmap?.[s.label] || roadmap?.[`Year_${s.key.slice(-1)}`],
    }))
    .filter((s) => s.data)

  const checklistItems = [
    immediateAction?.next_30_days && {
      key: 'day30',
      badge: 'Next 30 Days',
      text: immediateAction.next_30_days,
    },
    immediateAction?.next_90_days && {
      key: 'day90',
      badge: 'Next 90 Days',
      text: immediateAction.next_90_days,
    },
    immediateAction?.success_metric && {
      key: 'metric',
      badge: 'Success Metric',
      text: immediateAction.success_metric,
    },
  ].filter(Boolean)

  const completedChecklistCount = checklistItems.filter((item) => checkedTasks[item.key]).length

  if (loading || analyzing) return <LoadingView analyzing={analyzing} />

  if (error) {
    return (
      <div className="container mx-auto py-20 text-center px-4">
        <Card className="mx-auto max-w-md border-red-200 bg-red-50/70 p-8 rounded-3xl">
          <p className="font-semibold text-red-700">{error}</p>
          <Button asChild className="mt-6 rounded-full bg-[#1C1917] text-white hover:bg-stone-800">
            <Link href="/assessment">Retake Assessment</Link>
          </Button>
        </Card>
      </div>
    )
  }

  const sp = isPdfMode
    ? { section: 'mb-5', card: 'p-4', text: 'text-[13px]', gap: 'gap-4' }
    : { section: 'mb-8', card: 'p-6', text: 'text-base', gap: 'gap-6' }

  const activeRoadmapStep = roadmapSteps[activeYearIdx] || roadmapSteps[0]

  const DOSSIER_TABS = [
    { id: 'overview', label: 'Overview & Radar' },
    { id: 'careers', label: 'Career Matches' },
    { id: 'actions', label: `Action & Risks${completedChecklistCount > 0 ? ` (${completedChecklistCount}/${checklistItems.length})` : ''}` },
    { id: 'roadmap', label: '5-Year Timeline' },
  ]

  const showSection = (tabId) => isPdfMode || activeTab === tabId

  return (
    <main className={isPdfMode ? 'h-max bg-white' : 'bg-[#FAF8F4] py-4'}>
      {isPdfMode && (
        <style dangerouslySetInnerHTML={{ __html: `
          .avoid-break { page-break-inside: avoid !important; break-inside: avoid !important; }
          .pdf-page-break { page-break-before: always !important; break-before: page !important; height: 1px; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        `}} />
      )}

      <div className={isPdfMode ? 'space-y-6 max-w-none p-1' : 'space-y-8 p-4 sm:p-8'}>

        {/* ── PDF DOCUMENT HEADER BAR ── */}
        {isPdfMode && (
          <div className="flex items-center justify-between border-b border-stone-200 pb-3 text-xs text-stone-500">
            <span className="font-serif text-base font-semibold text-[#1C1917]">
              Vektor <span className="text-[#065F46]">AI</span> · Career Architecture Dossier
            </span>
            <span>
              {assessment?.users?.college ? `${assessment.users.college} · ` : ''}
              {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        )}

        {/* ── HERO DOSSIER BANNER ── */}
        <section className={`avoid-break bg-[#1C1917] text-[#FAF8F4] ${
          isPdfMode
            ? 'rounded-2xl p-6'
            : 'rounded-2xl sm:rounded-3xl p-5 sm:p-10 relative overflow-hidden mb-6 sm:mb-8'
        }`}>
          <div className="relative z-10">
            <div className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-300 ${isPdfMode ? 'mb-2' : 'mb-3 sm:mb-4'}`}>
              <Sparkles className="h-3 w-3" /> Vektor AI Dossier
            </div>
            <h1 className={`font-serif font-medium tracking-tight text-white ${isPdfMode ? 'text-2xl' : 'text-2xl sm:text-4xl lg:text-5xl'}`}>
              {studentName}, you are{' '}
              <span className="italic text-amber-300">{analysis.user_archetype}</span>
            </h1>
            <p className={`text-stone-300 leading-relaxed max-w-2xl ${isPdfMode ? 'mt-2 text-xs' : 'mt-4 text-sm sm:text-base'}`}>
              Custom-built from your 60-point psychometric signature, mapping your career trajectory across skills, blind spots, and 5-year milestones.
            </p>
          </div>
          {!isPdfMode && (
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#065F46]/30 blur-3xl" />
          )}
        </section>

        {/* ── DOSSIER NAVIGATION TABS (Web Mode Only) ── */}
        {!isPdfMode && (
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2 rounded-2xl border border-stone-200/90 bg-white p-1.5 sm:p-2 shadow-sm">
            {DOSSIER_TABS.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative sm:flex-1 sm:min-w-[140px] rounded-xl px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors duration-150 text-center ${
                    isActive
                      ? 'text-[#FAF8F4]'
                      : 'text-stone-600 hover:bg-[#FAF8F4] hover:text-[#1C1917]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dossier-active-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-[#065F46] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* ── EXECUTIVE SUMMARY ── */}
        {showSection('overview') && (
        <div key="tab-overview" className={!isPdfMode ? 'space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300' : ''}>
        <section className={sp.section}>
          <SectionHeading
            icon={BrainCircuit}
            title="Strategic Executive Summary"
            subtitle="Evidence-cited synthesis of your behavioural and aptitude profile."
            isPdfMode={isPdfMode}
          />
          <Card className="avoid-break border border-stone-200/90 bg-white shadow-none rounded-2xl">
            <CardContent className={`text-stone-700 leading-relaxed ${isPdfMode ? 'p-5 text-[13px] space-y-3' : 'p-6 sm:p-8 text-base space-y-4'}`}>
              {executiveSummaryParagraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* ── RADAR + DNA ── */}
        <div className={isPdfMode ? 'grid grid-cols-2 gap-4' : 'grid gap-6 lg:grid-cols-2'}>
          <section className={`min-w-0 avoid-break ${sp.section}`}>
            <SectionHeading icon={Activity} title="Psychometric Dimensions" isPdfMode={isPdfMode} />
            <Card className="border border-stone-200/90 bg-white shadow-none rounded-2xl">
              <CardContent className={isPdfMode ? 'p-4' : 'p-4 sm:p-5'}>
                <div className={isPdfMode ? 'h-[200px] w-full' : 'h-[230px] sm:h-[260px] w-full'}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius={isPdfMode ? '72%' : '65%'} data={chartData}>
                      <PolarGrid stroke="#E7E5E4" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#57534E', fontSize: isPdfMode ? 11 : 10, fontWeight: 600 }} />
                      <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#E7E5E4', backgroundColor: '#FAF8F4' }} />
                      <Radar name="Score" dataKey="score" stroke="#065F46" strokeWidth={2} fill="#065F46" fillOpacity={0.22} isAnimationActive={!isPdfMode} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {chartData.map((d) => (
                    <div key={d.subject} className="flex items-center gap-1.5 rounded-full bg-[#FAF8F4] border border-stone-200 px-3 py-1">
                      <span className="text-xs font-semibold text-[#1C1917]">{d.subject}</span>
                      <span className="text-xs font-bold text-[#065F46]">{d.score}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>

          <section className={`min-w-0 avoid-break ${sp.section}`}>
            <SectionHeading icon={Compass} title="Psychometric DNA" isPdfMode={isPdfMode} />
            <Card className="border border-stone-200/90 bg-white shadow-none rounded-3xl">
              <CardContent className={`${isPdfMode ? 'p-3 space-y-3' : 'p-4 sm:p-6 space-y-5'}`}>
                {profile.dominant_personality_traits?.length > 0 && (
                  <div>
                    <label className="text-[10px] font-bold uppercase text-stone-400 tracking-widest">
                      Dominant Personality Traits
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {profile.dominant_personality_traits.map((trait) => (
                        <span key={trait} className="rounded-full bg-[#F3EFE6] px-3 py-1 text-xs font-semibold text-[#1C1917] border border-stone-200/80">
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.learning_style && (
                  <div>
                    <label className="text-[10px] font-bold uppercase text-stone-400 tracking-widest">
                      Preferred Learning Style
                    </label>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600 italic">{profile.learning_style}</p>
                  </div>
                )}
                {profile.work_environment_fit && (
                  <div>
                    <label className="text-[10px] font-bold uppercase text-stone-400 tracking-widest">
                      Ideal Work Environment
                    </label>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">{profile.work_environment_fit}</p>
                  </div>
                )}
                {profile.collaboration_style && (
                  <div>
                    <label className="text-[10px] font-bold uppercase text-stone-400 tracking-widest">
                      Collaboration Style
                    </label>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">{profile.collaboration_style}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </div>
        </div>
        )}

        {/* ── CAREER MATCHES ── */}
        {showSection('careers') && (
        <div key="tab-careers" className={!isPdfMode ? 'space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300' : ''}>
        <section className={sp.section}>
          <SectionHeading
            icon={Target}
            title="Recommended Career Paths"
            subtitle="Matched to your highest-scoring interest and aptitude signals."
            isPdfMode={isPdfMode}
          />
          <div className={isPdfMode ? 'space-y-4' : 'grid gap-5 md:grid-cols-2 lg:grid-cols-3'}>
            {(analysis.top_career_matches || []).map((match, i) => (
              <Card key={i} className="avoid-break border border-stone-200/90 border-l-4 border-l-[#065F46] bg-white rounded-2xl shadow-none hover:shadow-md transition-shadow">
                <CardContent className={isPdfMode ? 'p-5' : 'p-5 sm:p-6'}>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#B45309] mb-1">
                    Match 0{i + 1}
                  </p>
                  <h3 className={`font-serif font-semibold text-[#1C1917] mb-2 ${isPdfMode ? 'text-base' : 'text-xl'}`}>
                    {match.career_title}
                  </h3>
                  <p className="text-sm text-stone-600 mb-3 leading-relaxed">
                    {match.match_reason || match.why_it_fits}
                  </p>
                  {match.growth_path && (
                    <p className="text-xs text-stone-500 mb-3 italic">{match.growth_path}</p>
                  )}
                  <div className="flex items-center gap-1.5 font-bold text-[#065F46] text-sm mb-3">
                    <BadgeIndianRupee className="h-4 w-4 text-[#B45309]" />
                    {match.starting_salary_inr}
                  </div>
                  {match.key_certifications?.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-1.5">
                        Key Credentials
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {match.key_certifications.map((cert) => (
                          <span key={cert} className="rounded-md bg-[#FAF8F4] border border-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
        </div>
        )}

        {/* ── GROWTH WARNINGS ── */}
        {showSection('actions') && (
        <div key="tab-actions" className={!isPdfMode ? 'space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300' : ''}>
        {blindSpots.length > 0 && (
          <section className={`avoid-break ${sp.section}`}>
            <SectionHeading
              icon={Lightbulb}
              title="Growth Warnings & Blind Spots"
              subtitle="Operational risks surfaced from your behavioural responses."
              isPdfMode={isPdfMode}
            />
            <Card className="border border-amber-200/80 bg-amber-50/50 rounded-3xl shadow-none">
              <CardContent className={isPdfMode ? 'p-3' : 'p-6'}>
                <ul className="space-y-2">
                  {blindSpots.map((spot, i) => (
                    <BlindSpotItem key={i} text={spot.text} isSevere={spot.isSevere} />
                  ))}
                </ul>
              </CardContent>
            </Card>
          </section>
        )}

        {/* ── INTERACTIVE 30 & 90-DAY ACTION CHECKLIST ── */}
        {checklistItems.length > 0 && (
          <section className={`avoid-break ${sp.section}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionHeading
                icon={Timer}
                title="Immediate Action Checklist"
                subtitle={isPdfMode ? undefined : 'Click milestones to track your 30 & 90-day execution.'}
                isPdfMode={isPdfMode}
              />
              {!isPdfMode && (
                <span className="mb-5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-semibold text-[#065F46]">
                  {completedChecklistCount} / {checklistItems.length} Completed
                </span>
              )}
            </div>
            <Card className="border-0 bg-[#065F46] text-[#FAF8F4] rounded-3xl shadow-sm">
              <CardContent className={isPdfMode ? 'p-4 space-y-3' : 'p-6 sm:p-8 space-y-3.5'}>
                {checklistItems.map((item) => {
                  const isChecked = !!checkedTasks[item.key]
                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={isPdfMode}
                      onClick={() => !isPdfMode && toggleTask(item.key)}
                      className={`w-full flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/5 p-4 text-left transition-all ${
                        !isPdfMode ? 'hover:bg-white/10 cursor-pointer' : ''
                      }`}
                    >
                      {!isPdfMode && (
                        isChecked
                          ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                          : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-white/50" />
                      )}
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                          {item.badge}
                        </p>
                        <p className={`mt-1 text-sm sm:text-base leading-relaxed ${
                          isChecked && !isPdfMode ? 'line-through text-white/60' : 'text-white'
                        }`}>
                          {item.text}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </CardContent>
            </Card>
          </section>
        )}
        </div>
        )}

        {/* ── INDIA VS ABROAD ── */}
        {showSection('careers') && analysis.india_vs_abroad_guidance && (
          <section className={`avoid-break ${sp.section}`}>
            <SectionHeading
              icon={Globe}
              title="Geographic Routing (India vs. Abroad)"
              subtitle="Calibrated to your global mobility preference."
              isPdfMode={isPdfMode}
            />
            <Card className="border border-stone-200/90 bg-white rounded-3xl shadow-none">
              <CardContent className={isPdfMode ? 'p-3' : 'p-6'}>
                <p className="text-sm sm:text-base leading-relaxed text-stone-700">
                  {analysis.india_vs_abroad_guidance}
                </p>
              </CardContent>
            </Card>
          </section>
        )}

        {isPdfMode && <div className="pdf-page-break" />}

        {/* ── INTERACTIVE 5-YEAR ROADMAP ── */}
        {showSection('roadmap') && (
        <section key="tab-roadmap" className={isPdfMode ? 'pt-2' : 'mt-4 animate-in fade-in slide-in-from-bottom-2 duration-300'}>
          <SectionHeading
            icon={TrendingUp}
            title="Your 5-Year Career Architecture"
            subtitle="Interactive milestone timeline from Year 1 foundation to Year 5 mastery."
            isPdfMode={isPdfMode}
          />

          {/* Interactive Year Switcher (web mode only) */}
          {!isPdfMode && roadmapSteps.length > 0 && (
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap gap-2">
                {roadmapSteps.map((step, idx) => {
                  const active = idx === activeYearIdx
                  return (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => setActiveYearIdx(idx)}
                      className={`rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#1C1917] text-[#FAF8F4] shadow-sm'
                          : 'border border-stone-200 bg-white text-stone-600 hover:border-[#065F46] hover:text-[#065F46]'
                      }`}
                    >
                      {step.label}: {step.title.split('&')[0].trim()}
                    </button>
                  )
                })}
              </div>

              {activeRoadmapStep && (
                <Card key={activeYearIdx} className="border border-stone-200/90 bg-white rounded-3xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className={`h-1.5 w-full ${activeRoadmapStep.color}`} />
                  <CardContent className="p-4 sm:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${activeRoadmapStep.color}`}>
                        <activeRoadmapStep.icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                          {activeRoadmapStep.label} Spotlight
                        </p>
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917]">
                          {activeRoadmapStep.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-sm sm:text-base leading-relaxed text-stone-700">
                      {activeRoadmapStep.data}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Full 5-Year Grid (always shown in PDF mode, and as overview cards below spotlight) */}
          <div className={isPdfMode ? 'space-y-4' : 'grid gap-5 md:grid-cols-2 lg:grid-cols-3'}>
            {roadmapSteps.map((step, i) => (
              <div key={i} className="avoid-break" style={{ pageBreakInside: 'avoid' }}>
                <Card
                  onClick={() => !isPdfMode && setActiveYearIdx(i)}
                  className={`border bg-white rounded-3xl overflow-hidden transition-all ${
                    isPdfMode
                      ? 'shadow-none border-stone-200'
                      : i === activeYearIdx
                      ? 'border-[#065F46] ring-1 ring-[#065F46] cursor-pointer'
                      : 'border-stone-200/90 hover:border-stone-300 cursor-pointer'
                  }`}
                >
                  <div className={`h-1.5 w-full ${step.color}`} />
                  <CardHeader className={isPdfMode ? 'p-3 pb-1' : 'pb-2'}>
                    <div className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-white shrink-0 ${step.color}`}>
                        <step.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">{step.label}</p>
                        <p className={`font-serif font-semibold text-[#1C1917] ${isPdfMode ? 'text-base' : 'text-lg'}`}>
                          {step.title}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className={isPdfMode ? 'p-3 pt-0' : ''}>
                    <p
                      className="text-sm leading-relaxed text-stone-600"
                      style={isPdfMode ? { pageBreakInside: 'avoid', orphans: 3, widows: 3 } : {}}
                    >
                      {step.data}
                    </p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </section>
        )}

      </div>
    </main>
  )
}

export default ResultDashboardReal
