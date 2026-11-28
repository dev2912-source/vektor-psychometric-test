'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

const VektorLogo = ({ href = '/', className, compact = false }) => {
  const mark = (
    <div className={cn('inline-flex items-center gap-2 sm:gap-2.5 group shrink-0', className)}>
      <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#065F46] text-[#FAF8F4] shadow-sm transition-transform duration-200 group-hover:scale-105 shrink-0">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-4 w-4 sm:h-5 sm:w-5"
        >
          <path
            d="M5 17L11.5 6L15.5 13L19 7"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="7" r="2.2" fill="#F59E0B" />
        </svg>
      </div>
      <div className="flex items-baseline gap-1 sm:gap-1.5">
        <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1917]">
          Vektor
        </span>
        {!compact && (
          <span className="rounded-md border border-amber-700/20 bg-amber-50 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-[#B45309]">
            AI
          </span>
        )}
      </div>
    </div>
  )

  if (!href) return mark

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {mark}
    </Link>
  )
}

export default VektorLogo
