'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Footer() {
  const pathname = usePathname()
  if (pathname === '/assessment') return null

  return (
    <footer className="border-t border-stone-200/80 bg-[#FAF8F4] py-6 text-xs text-stone-500">
      <div className="container mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
        <p>&copy; {new Date().getFullYear()} Vektor AI</p>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-6">
          <Link href="/" className="hover:text-[#1C1917] transition-colors">Overview</Link>
          <Link href="/#methodology" className="hover:text-[#1C1917] transition-colors">Methodology</Link>
          <Link href="/#deliverables" className="hover:text-[#1C1917] transition-colors">Deliverables</Link>
          <Link href="/history" className="hover:text-[#1C1917] transition-colors">Lookup Report</Link>
        </nav>
      </div>
    </footer>
  )
}
