'use client'

import Link from 'next/link'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function GlobalError({ reset }) {
  return (
    <div className="flex min-h-[78vh] flex-col items-center justify-center bg-[#FAF8F4] px-4 pt-24 pb-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-[#B45309] border border-amber-200/70">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">Unexpected Error</p>
      <h1 className="mt-2 font-serif text-3xl font-medium text-[#1C1917] sm:text-4xl">
        Something interrupted this view.
      </h1>
      <p className="mt-3 max-w-md text-sm text-stone-600">
        You can retry loading this page or return to the overview.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button
          onClick={() => reset()}
          className="h-11 rounded-full bg-[#065F46] px-6 text-sm font-semibold text-white hover:bg-[#064E3B]"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full border-stone-300 px-6 text-sm font-semibold text-[#1C1917]">
          <Link href="/">Back to Overview</Link>
        </Button>
      </div>
    </div>
  )
}
