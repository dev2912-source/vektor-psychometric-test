import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-[78vh] flex-col items-center justify-center bg-[#FAF8F4] px-4 pt-24 pb-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3EFE6] text-[#065F46]">
        <Compass className="h-8 w-8" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">404 · Not Found</p>
      <h1 className="mt-2 font-serif text-3xl font-medium text-[#1C1917] sm:text-5xl">
        This path isn&apos;t on the map.
      </h1>
      <p className="mt-3 max-w-md text-sm sm:text-base text-stone-600">
        The page or dossier you requested doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="h-11 rounded-full bg-[#065F46] px-6 text-sm font-semibold text-white hover:bg-[#064E3B]">
          <Link href="/" className="inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full border-stone-300 px-6 text-sm font-semibold text-[#1C1917]">
          <Link href="/history">Lookup Dossier</Link>
        </Button>
      </div>
    </div>
  )
}
