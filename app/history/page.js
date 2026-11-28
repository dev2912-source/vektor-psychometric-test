'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Calendar,
  FileSearch,
  History,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function HistoryLookupPage() {
  const [email, setEmail] = useState('')
  const [recentEmail, setRecentEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('vektor_last_email')
      if (saved) setRecentEmail(saved)
    } catch {
      // ignore storage errors
    }
  }, [])

  const runLookup = async (targetEmail) => {
    const clean = targetEmail.trim()
    if (!clean) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch(`/api/history?email=${encodeURIComponent(clean)}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to search reports')
      }

      try {
        window.localStorage.setItem('vektor_last_email', clean)
        setRecentEmail(clean)
      } catch {
        // ignore storage errors
      }

      setResult(data)
    } catch (err) {
      setError(err?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    await runLookup(email)
  }

  return (
    <div className="relative min-h-[82vh] overflow-hidden bg-[#FAF8F4] pt-28 pb-16 sm:pt-32 sm:pb-24">
      {/* Subtle architectural grid-paper backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #E7E5E4 1px, transparent 1px), linear-gradient(to bottom, #E7E5E4 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse 75% 55% at 50% 25%, #000 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 55% at 50% 25%, #000 30%, transparent 100%)',
        }}
      />

      <div className="container relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-amber-700/20 bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#B45309] shadow-sm">
            <History className="h-3.5 w-3.5" />
            Dossier Archive
          </div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[#1C1917] sm:text-5xl">
            Retrieve Your Saved Career Roadmap
          </h1>
          <p className="mx-auto max-w-lg text-sm sm:text-base text-stone-600">
            Enter the email address used during your Vektor AI diagnostic to reopen your interactive dossier or export an A4 PDF.
          </p>
        </div>

        {/* Pill Search Bar */}
        <form onSubmit={handleSearch} className="mt-9">
          <div className="flex flex-col gap-2.5 rounded-3xl sm:rounded-full border border-stone-200/90 bg-white p-2.5 shadow-[0_14px_40px_-15px_rgba(28,25,23,0.1)] sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full rounded-full bg-transparent py-2.5 pl-11 pr-4 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none"
              />
            </div>
            <Button
              type="submit"
              disabled={loading || !email.trim()}
              className="h-11 w-full sm:w-auto rounded-full bg-[#065F46] px-7 text-sm font-semibold text-white hover:bg-[#064E3B] transition-all"
            >
              {loading ? (
                <>
                  Searching <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                </>
              ) : (
                'Find Dossiers'
              )}
            </Button>
          </div>
        </form>

        {/* Quick Recent Email Chip */}
        {recentEmail && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-stone-500">
            <span>Recent:</span>
            <button
              type="button"
              onClick={() => {
                setEmail(recentEmail)
                runLookup(recentEmail)
              }}
              className="max-w-full truncate rounded-full border border-stone-200 bg-white px-3 py-1 font-medium text-[#065F46] hover:border-[#065F46] transition-colors"
            >
              {recentEmail}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-10 space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-300">
            {!result.user || result.assessments?.length === 0 ? (
              <Card className="rounded-3xl border border-stone-200/90 bg-white p-8 text-center shadow-sm">
                <FileSearch className="mx-auto h-10 w-10 text-stone-400" />
                <h2 className="mt-4 font-serif text-2xl font-medium text-[#1C1917]">
                  No dossiers found
                </h2>
                <p className="mt-2 text-sm text-stone-500">
                  We couldn&apos;t find a saved assessment for <span className="font-semibold text-[#1C1917]">{email}</span>.
                </p>
                <Button asChild className="mt-6 h-11 rounded-full bg-[#065F46] px-6 text-white hover:bg-[#064E3B]">
                  <Link href="/assessment">Take the 60-Point Assessment</Link>
                </Button>
              </Card>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#065F46]">
                      Candidate Profile
                    </p>
                    <p className="font-serif text-xl font-medium text-[#1C1917]">
                      {result.user.name} ·{' '}
                      <span className="text-stone-500 text-base">{result.user.college}</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F3EFE6] border border-stone-200 px-3.5 py-1 text-xs font-semibold text-stone-700">
                    {result.assessments.length}{' '}
                    {result.assessments.length === 1 ? 'Dossier' : 'Dossiers'}
                  </span>
                </div>

                <div className="space-y-4">
                  {result.assessments.map((item) => (
                    <Card
                      key={item.id}
                      className="rounded-3xl border border-stone-200/90 bg-white shadow-sm hover:border-[#065F46]/40 hover:shadow-md transition-all"
                    >
                      <CardContent className="flex flex-col gap-4 p-4 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                              item.has_analysis
                                ? 'bg-emerald-50 text-[#065F46] border border-emerald-200/70'
                                : 'bg-amber-50 text-[#B45309] border border-amber-200/70'
                            }`}
                          >
                            <Sparkles className="h-3 w-3" />
                            {item.has_analysis ? 'AI Dossier Ready' : 'Draft Assessment'}
                          </span>
                          <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                            {item.archetype}
                          </h3>
                          {item.top_career && (
                            <p className="text-sm text-stone-600">
                              Top Career Match:{' '}
                              <span className="font-semibold text-[#065F46]">{item.top_career}</span>
                            </p>
                          )}
                          <p className="inline-flex items-center gap-1.5 text-xs text-stone-400">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(item.updated_at || item.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        </div>

                        <Button
                          asChild
                          className="h-11 w-full sm:w-auto rounded-full bg-[#1C1917] px-6 text-xs font-semibold text-[#FAF8F4] hover:bg-[#065F46] transition-colors shrink-0"
                        >
                          <Link href={`/result?id=${item.id}`} className="inline-flex items-center gap-2">
                            Open Dossier
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
