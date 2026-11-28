'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import ResultDashboardReal from '@/components/result-dashboard-real'
import { Download, Loader2, Share2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { generateVektorPdf } from '@/lib/generate-vektor-pdf'

const ResultPage = () => {
  const searchParams = useSearchParams()
  const assessmentId = searchParams.get('id') || ''

  const [isDownloading, setIsDownloading] = useState(false)
  const [loadedAssessment, setLoadedAssessment] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!assessmentId) {
      console.warn('No assessment ID in URL — user may have landed here directly.')
    }
  }, [assessmentId])

  const handleDownloadPDF = async () => {
    if (!loadedAssessment) return
    setIsDownloading(true)
    try {
      generateVektorPdf(loadedAssessment)
    } catch (error) {
      console.error('PDF Generation Failed:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      console.warn('Clipboard copy failed')
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] pt-24 pb-8 sm:pt-28 sm:pb-12">
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 max-w-5xl">

        {/* Action bar — only shown once report is ready */}
        {loadedAssessment && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="text-xs sm:text-sm font-medium text-stone-500">
              Your personalized Vektor AI career dossier is ready.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto sm:ml-auto">
              <Button
                variant="outline"
                onClick={handleCopyLink}
                className="flex-1 sm:flex-initial h-10 sm:h-11 rounded-full px-4 sm:px-5 text-xs sm:text-sm font-medium border-stone-300 bg-white text-[#1C1917] hover:border-[#065F46] hover:text-[#065F46] transition-all"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="mr-1.5 sm:mr-2 h-4 w-4 text-[#059669]" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Share2 className="mr-1.5 sm:mr-2 h-4 w-4" />
                    Share Dossier
                  </>
                )}
              </Button>

              <Button
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="flex-1 sm:flex-initial h-10 sm:h-11 rounded-full bg-[#065F46] px-4 sm:px-6 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-[#064E3B] transition-all disabled:opacity-70"
              >
                {isDownloading ? (
                  <>
                    Generating PDF
                    <Loader2 className="ml-1.5 sm:ml-2 h-4 w-4 animate-spin" />
                  </>
                ) : (
                  <>
                    Download PDF
                    <Download className="ml-1.5 sm:ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Report container */}
        <div
          id="vektor-report"
          className="rounded-2xl sm:rounded-3xl border border-stone-200/90 bg-[#FAF8F4] overflow-hidden shadow-sm"
        >
          <ResultDashboardReal
            assessmentId={assessmentId}
            onReady={(data) => setLoadedAssessment(data)}
            isPdfMode={false}
          />
        </div>
      </div>
    </div>
  )
}

const ResultPageWrapper = () => (
  <Suspense
    fallback={
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#065F46]" />
      </div>
    }
  >
    <ResultPage />
  </Suspense>
)

export default ResultPageWrapper
