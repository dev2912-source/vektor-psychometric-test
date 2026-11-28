"use client"

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Sparkles,
  Lock,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  assessmentSections,
  assessmentQuestions,
} from '@/lib/psychometric-assessment'

// ─────────────────────────────────────────────
// PROCESSING VIEW
// ─────────────────────────────────────────────
const ProcessingView = () => {
  const [step, setStep] = useState(0)
  const messages = [
    'Synthesizing your 60-point profile...',
    'AI engine mapping intrinsic traits...',
    'Evaluating industry compatibility...',
    'Generating 5-year transformation roadmap...',
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev < messages.length - 1 ? prev + 1 : prev))
    }, 2500)
    return () => clearInterval(interval)
  }, [messages.length])

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in zoom-in duration-500">
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full bg-[#065F46]/15 animate-ping" />
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-[#FAF8F4] border-2 border-[#065F46] shadow-lg">
          <Loader2 className="w-9 h-9 text-[#065F46] animate-spin" />
        </div>
      </div>
      <h3 className="font-serif text-2xl font-medium text-[#1C1917] mb-2">Synthesizing Your Dossier</h3>
      <p className="text-stone-500 mb-8 text-sm">
        Please do not refresh. Vektor AI is assembling your 5-year career architecture.
      </p>
      <div className="w-full max-w-xs space-y-3.5">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 transition-all duration-500 ${
              i === step
                ? 'opacity-100 translate-x-1.5'
                : i < step
                ? 'opacity-45'
                : 'opacity-15'
            }`}
          >
            {i < step ? (
              <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
            ) : (
              <Sparkles
                className={`w-4 h-4 shrink-0 ${i === step ? 'text-[#B45309]' : 'text-stone-300'}`}
              />
            )}
            <span
              className={`text-xs font-semibold uppercase tracking-wider text-left ${
                i === step ? 'text-[#1C1917]' : 'text-stone-400'
              }`}
            >
              {msg}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
const AssessmentFlowPsychometric = () => {
  const router = useRouter()

  const [isFormCompleted, setIsFormCompleted] = useState(false)
  const [absoluteStep, setAbsoluteStep] = useState(1)
  const [highestStep, setHighestStep] = useState(1) // Tracks the furthest question reached for the Map
  const [currentSectionIdx, setCurrentSectionIdx] = useState(0)
  const [textResponse, setTextResponse] = useState('')
  
  const [isTransitioning, setIsTransitioning] = useState(false) // Prevents double-tap skipping
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const [answersMap, setAnswersMap] = useState({})
  const [completedSteps, setCompletedSteps] = useState([])
  const [formData, setFormData] = useState({ name: '', email: '', college: '' })
  const [showMap, setShowMap] = useState(false)
  const [draftHydrated, setDraftHydrated] = useState(false)

  const DRAFT_KEY = 'vektor_assessment_draft_v1'

  const totalSteps = assessmentQuestions.length // 60
  const progress = (absoluteStep / totalSteps) * 100

  const currentQuestion = assessmentQuestions[absoluteStep - 1]
  const isOpenEnded = currentQuestion?.input_type === 'text'
  const isLastStep = absoluteStep === totalSteps
  const currentSection = assessmentSections[currentSectionIdx]

  // Track the furthest step reached so users can freely navigate backwards and forwards via the Map
  useEffect(() => {
    setHighestStep((prev) => Math.max(prev, absoluteStep))
  }, [absoluteStep])

  useEffect(() => {
    let count = 0
    for (let i = 0; i < assessmentSections.length; i++) {
      count += assessmentSections[i].questions.length
      if (absoluteStep <= count) {
        setCurrentSectionIdx(i)
        break
      }
    }
  }, [absoluteStep])

  useEffect(() => {
    if (isOpenEnded) {
      setTextResponse(answersMap[currentQuestion.id] || '')
    }
  }, [absoluteStep, isOpenEnded, currentQuestion.id, answersMap])

  // Restore saved draft from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed.formData) setFormData(parsed.formData)
        if (parsed.answersMap) setAnswersMap(parsed.answersMap)
        if (Array.isArray(parsed.completedSteps)) setCompletedSteps(parsed.completedSteps)
        if (typeof parsed.absoluteStep === 'number') setAbsoluteStep(parsed.absoluteStep)
        if (typeof parsed.isFormCompleted === 'boolean') setIsFormCompleted(parsed.isFormCompleted)
      }
    } catch {
      // ignore storage errors
    } finally {
      setDraftHydrated(true)
    }
  }, [])

  // Auto-save progress to localStorage
  useEffect(() => {
    if (!draftHydrated || isSubmitting) return
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ formData, answersMap, completedSteps, absoluteStep, isFormCompleted })
      )
    } catch {
      // ignore storage errors
    }
  }, [draftHydrated, isSubmitting, formData, answersMap, completedSteps, absoluteStep, isFormCompleted])

  const isFormValid =
    formData.name.trim() !== '' &&
    formData.email.includes('@') &&
    formData.college.trim() !== ''

  const handleStartTest = () => {
    setIsFormCompleted(true)
  }

  const handleDemoAutofill = () => {
    const demoProfile = {
      name: 'Aarav Mehta',
      email: 'aarav.demo@vektor.ai',
      college: 'NIT Surat, B.Tech CSE',
    }
    const demoOpenEnded = {
      56: 'Building applied AI products and scalable developer tools that solve real bottlenecks.',
      57: 'Led a 4-person hackathon team through a broken backend API 6 hours before demo by rewriting the pipeline in TypeScript.',
      58: 'Patrick Collison — I admire his obsession with craft, long-term systems thinking, and compounding execution.',
      59: 'Designing tools, reading technical architecture blogs, and mentoring junior builders — very close to my CS degree.',
      60: 'Both: build strong product fundamentals in India for 2 years, then target global AI labs or remote founding roles.',
    }
    const demoAnswers = {}
    const demoSteps = []
    assessmentQuestions.forEach((q, idx) => {
      if (q.input_type === 'text') {
        demoAnswers[q.id] = demoOpenEnded[q.id] || 'Focused on continuous technical mastery and building impactful software.'
      } else {
        const opts = q.options || []
        const pickIdx = idx % 3 === 0 ? 0 : idx % 2 === 0 ? 1 : 2
        demoAnswers[q.id] = opts[Math.min(pickIdx, opts.length - 1)]?.value || 2
      }
      demoSteps.push(idx + 1)
    })

    setFormData(demoProfile)
    setAnswersMap(demoAnswers)
    setCompletedSteps(demoSteps)
    setHighestStep(assessmentQuestions.length)
    setAbsoluteStep(assessmentQuestions.length)
    setIsFormCompleted(true)
    setTextResponse(demoAnswers[60] || '')
  }

  const handleResetDraft = () => {
    try {
      window.localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }
    setFormData({ name: '', email: '', college: '' })
    setAnswersMap({})
    setCompletedSteps([])
    setHighestStep(1)
    setAbsoluteStep(1)
    setIsFormCompleted(false)
    setTextResponse('')
  }

  const submitAssessment = async (finalMap) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const orderedAnswers = assessmentQuestions.map(q => finalMap[q.id])

      const missingIndex = orderedAnswers.findIndex(a => a === undefined || a === null || a === '')
      if (missingIndex !== -1) {
        throw new Error(`Question ${missingIndex + 1} is missing an answer. Please use the Assessment Map below to jump back and answer it!`)
      }

      const response = await fetch('/api/submit-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          college: formData.college,
          answers: orderedAnswers,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Submission failed')
      }

      if (data.assessmentId) {
        try {
          window.localStorage.removeItem(DRAFT_KEY)
        } catch {
          // ignore
        }
        router.push(`/result?id=${data.assessmentId}`)
      } else {
        throw new Error('No assessment ID returned')
      }
    } catch (error) {
      console.error('Submission error:', error)
      setSubmitError(error.message || 'Something went wrong. Please try again.')
      setIsSubmitting(false)
      setIsTransitioning(false)
    }
  }

  const handleNext = async (selectedOptionValue = null) => {
    if (isTransitioning || isSubmitting) return // Double-tap protection

    setIsTransitioning(true)
    const qId = currentQuestion.id
    const finalAnswer = isOpenEnded ? textResponse.trim() : selectedOptionValue

    if (!completedSteps.includes(absoluteStep)) {
      setCompletedSteps((prev) => [...prev, absoluteStep])
    }

    const newMap = { ...answersMap, [qId]: finalAnswer }
    setAnswersMap(newMap)

    if (isLastStep) {
      submitAssessment(newMap)
      return
    }

    setTimeout(() => {
      setAbsoluteStep((prev) => prev + 1)
      setTextResponse('')
      setIsTransitioning(false) // Unlock buttons for the next question
    }, 220)
  }

  const handlePrevious = () => {
    if (isTransitioning) return
    
    if (absoluteStep > 1) {
      setAbsoluteStep((prev) => prev - 1)
    } else {
      setIsFormCompleted(false)
    }
  }

  const currentAnswer = answersMap[currentQuestion?.id]
  const canProceedOpenEnded = isOpenEnded && textResponse.trim().length > 0

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────
  return (
    <main className="min-h-[100dvh] bg-[#FAF8F4] pt-24 pb-8 sm:pb-10 flex items-start lg:items-center">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_300px] items-center">

          {/* ── MAIN CARD ── */}
          <Card className="min-w-0 overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-[0_20px_60px_-15px_rgba(28,25,23,0.08)]">

            {/* Progress Header */}
            <div className="bg-[#1C1917] px-4 py-3 sm:px-5 text-[#FAF8F4]">
              {!isFormCompleted ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium uppercase tracking-widest text-stone-300">
                    Step 01 · Candidate Profile
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold text-amber-400 shrink-0 whitespace-nowrap">
                    Profile → 60 Questions
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-300">
                    Section {currentSectionIdx + 1} · {currentSection?.title}
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
                    {absoluteStep} / {totalSteps}
                  </span>
                </div>
              )}
              <Progress
                value={!isFormCompleted ? 0 : progress}
                className="mt-4 h-1.5 bg-white/15"
                indicatorClassName="bg-[#059669]"
              />
            </div>

            <CardContent className="p-4 sm:p-5">
              <div className="mx-auto max-w-xl">

                {/* ── PROCESSING ── */}
                {isSubmitting ? (
                  <ProcessingView />

                ) : !isFormCompleted ? (
                  /* ── PROFILE FORM ── */
                  <div className="space-y-6 py-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B45309]">
                        Intake
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
                        Tell us who you are
                      </h3>
                      <p className="mt-1.5 text-sm text-stone-500">
                        Takes ~15 minutes across 6 psychometric sections. Your progress is saved locally.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-stone-600">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Aarav Sharma"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full rounded-2xl border border-stone-200 bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#065F46] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#065F46]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-stone-600">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          placeholder="aarav@college.edu"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full rounded-2xl border border-stone-200 bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#065F46] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#065F46]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-stone-600">
                          College / University *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. NIT Surat, B.Tech CSE"
                          value={formData.college}
                          onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                          className="w-full rounded-2xl border border-stone-200 bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#065F46] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#065F46]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
                      <div className="flex flex-wrap items-center gap-3 order-2 sm:order-1">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
                          <Lock className="w-3.5 h-3.5 text-[#065F46]" />
                          <span>100% Free · Auto-saved locally</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleDemoAutofill}
                          className="text-xs font-semibold text-[#B45309] underline decoration-amber-700/30 underline-offset-4 hover:text-[#92400E]"
                        >
                          Fill Demo Profile &amp; Answers
                        </button>
                      </div>
                      <Button
                        onClick={handleStartTest}
                        disabled={!isFormValid}
                        className={`order-1 sm:order-2 w-full sm:w-auto h-12 rounded-full px-7 text-sm font-semibold text-white transition-all shadow-sm ${
                          isFormValid
                            ? 'bg-[#065F46] hover:bg-[#064E3B] hover:-translate-y-0.5'
                            : 'bg-stone-300 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        Begin Assessment <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                ) : isOpenEnded ? (
                  /* ── OPEN-ENDED QUESTION ── */
                  <div key={absoluteStep} className="space-y-4 py-1 animate-in fade-in slide-in-from-right-3 duration-200">
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B45309]">
                        {currentSection?.title} · Reflection {absoluteStep}
                      </span>
                      <p className="font-serif text-lg font-medium text-[#1C1917] leading-snug sm:text-xl">
                        {currentQuestion.question}
                      </p>
                    </div>
                    <textarea
                      value={textResponse}
                      onChange={(e) => setTextResponse(e.target.value)}
                      placeholder="Write a specific, honest reflection. Vektor AI uses this directly in your executive summary and Year 5 milestone..."
                      className="w-full h-28 rounded-2xl border border-stone-200 bg-[#FAF8F4] p-3.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#065F46] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#065F46]"
                    />
                    {submitError && (
                      <div className="text-sm text-red-700 font-medium bg-red-50 p-4 rounded-2xl border border-red-200">
                        {submitError}
                      </div>
                    )}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-stone-100">
                      <div className="flex items-center justify-between sm:justify-start gap-2">
                        <Button
                          variant="ghost"
                          onClick={handlePrevious}
                          disabled={isTransitioning}
                          className="text-stone-500 hover:text-[#1C1917]"
                        >
                          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                        </Button>
                        <button
                          type="button"
                          onClick={handleResetDraft}
                          className="px-2 py-1 text-xs font-medium text-stone-400 hover:text-stone-600"
                        >
                          Reset
                        </button>
                      </div>
                      <Button
                        onClick={() => handleNext(null)}
                        disabled={!canProceedOpenEnded || isTransitioning}
                        className="h-12 w-full sm:w-auto rounded-full bg-[#065F46] px-6 sm:px-8 text-sm font-semibold text-white shadow-sm hover:bg-[#064E3B] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLastStep ? 'Generate My Dossier' : 'Next Reflection'}{' '}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                ) : (
                  /* ── CHOICE QUESTION ── */
                  <div key={absoluteStep} className="space-y-3 py-0.5 animate-in fade-in slide-in-from-right-3 duration-200">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B45309]">
                        {currentSection?.title} · Question {absoluteStep}
                      </span>
                      <p className="font-serif text-base font-medium text-[#1C1917] leading-snug sm:text-lg">
                        {currentQuestion.question}
                      </p>
                    </div>

                    <div className="grid gap-1.5">
                      {currentQuestion.options.map((opt, optIdx) => {
                        const isSelected = currentAnswer === opt.value
                        const letter = String.fromCharCode(65 + optIdx)
                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleNext(opt.value)}
                            disabled={isTransitioning}
                            className={`group w-full min-h-[44px] flex items-center gap-3 rounded-xl border px-3.5 py-2.5 sm:py-2 text-left text-[13px] font-medium transition-all duration-150 ${
                              isSelected
                                ? 'border-[#065F46] bg-emerald-50/80 text-[#065F46] shadow-[0_0_0_1px_#065F46]'
                                : 'border-stone-200 text-stone-700 bg-[#FAF8F4]/60 hover:-translate-y-0.5 hover:border-[#065F46]/50 hover:bg-white hover:shadow-sm active:scale-[0.99]'
                            } ${isTransitioning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                                isSelected
                                  ? 'bg-[#065F46] text-white'
                                  : 'bg-stone-200/70 text-stone-600 group-hover:bg-[#065F46] group-hover:text-white'
                              }`}
                            >
                              {letter}
                            </span>
                            <span>{opt.label}</span>
                          </button>
                        )
                      })}
                    </div>

                    <div className="flex justify-start pt-2.5 border-t border-stone-100">
                      <Button
                        variant="ghost"
                        onClick={handlePrevious}
                        disabled={isTransitioning}
                        className="text-stone-500 hover:text-[#1C1917]"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {absoluteStep === 1 ? 'Back to Details' : 'Previous Question'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* ── COLLAPSIBLE ASSESSMENT MAP ── */}
              {isFormCompleted && !isSubmitting && (
                <div className="mt-3 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowMap((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-2xl border border-stone-200/80 bg-[#FAF8F4] px-4 py-3 text-left transition-colors hover:border-stone-300"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
                        Assessment Map
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                        {completedSteps.length} / {totalSteps} Answered
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-stone-500 transition-transform duration-200 ${
                        showMap ? 'rotate-180 text-[#065F46]' : ''
                      }`}
                    />
                  </button>

                  {showMap && (
                    <div className="mt-3 max-h-40 sm:max-h-44 overflow-y-auto p-1 flex flex-wrap gap-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                      {assessmentQuestions.map((_, i) => {
                        const stepNum = i + 1
                        const isCompleted = completedSteps.includes(stepNum)
                        const isCurrent = absoluteStep === stepNum
                        const isClickable = stepNum <= highestStep && !isTransitioning

                        return (
                          <button
                            key={i}
                            onClick={() => {
                              if (isClickable) {
                                setAbsoluteStep(stepNum)
                              }
                            }}
                            disabled={!isClickable}
                            title={isClickable ? `Jump to Question ${stepNum}` : `Locked`}
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all ${
                              isCompleted ? 'bg-[#065F46] text-white' : 'bg-stone-100 text-stone-400'
                            } ${isCurrent ? 'ring-2 ring-[#B45309] ring-offset-2' : ''} ${
                              isClickable ? 'cursor-pointer hover:scale-110 active:scale-95' : 'opacity-45 cursor-not-allowed'
                            }`}
                          >
                            {stepNum}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* ── SIDEBAR ── */}
          <aside className="space-y-6 hidden lg:block">
            <Card className="border border-stone-200/90 rounded-3xl bg-[#1C1917] text-[#FAF8F4] shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                    <ClipboardCheck className="h-5 w-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-stone-400">Diagnostic Structure</p>
                    <p className="font-serif text-base font-medium">6-Section Architecture</p>
                  </div>
                </div>
                <div className="mt-6 space-y-3.5">
                  {assessmentSections.map((s, i) => {
                    const isPassed = isFormCompleted && currentSectionIdx > i
                    const isActive = isFormCompleted && currentSectionIdx === i
                    const isUpcoming = !isFormCompleted || currentSectionIdx < i
                    return (
                      <div
                        key={s.id}
                        className={`flex items-center gap-3 text-sm transition-opacity ${
                          isUpcoming ? 'opacity-40' : 'opacity-100'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            isPassed ? 'text-[#059669]' : isActive ? 'text-amber-400' : 'text-stone-400'
                          }`}
                        />
                        <span className={isActive ? 'font-semibold text-amber-300' : 'text-stone-200'}>
                          {s.title}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </aside>

        </div>
      </div>
    </main>
  )
}

export default AssessmentFlowPsychometric
