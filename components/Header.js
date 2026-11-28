'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import VektorLogo from './vektor-logo'

const NAV_LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/#methodology', label: 'Methodology' },
  { href: '/#deliverables', label: 'Deliverables' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/history', label: 'Lookup' },
]

const SECTION_IDS = ['methodology', 'deliverables', 'faq']

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeHash, setActiveHash] = useState('')
  const pathname = usePathname()

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    const syncHash = () => {
      setActiveHash(window.location.hash || '')
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)

    if (pathname !== '/') {
      setActiveHash('')
      return () => window.removeEventListener('hashchange', syncHash)
    }

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean)
    if (elements.length === 0) {
      return () => window.removeEventListener('hashchange', syncHash)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible?.target?.id) {
          setActiveHash(`#${visible.target.id}`)
        } else if (elements[0] && window.scrollY < elements[0].offsetTop - 180) {
          setActiveHash('')
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 }
    )

    elements.forEach((el) => observer.observe(el))
    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', syncHash)
    }
  }, [pathname])

  const isLinkActive = (href) => {
    if (href === '/') return pathname === '/' && !activeHash
    if (href.startsWith('/#')) return pathname === '/' && activeHash === href.slice(1)
    return pathname === href
  }

  const handleLinkClick = (href) => {
    if (href.startsWith('/#')) {
      setActiveHash(href.slice(1))
    } else {
      setActiveHash('')
    }
    setIsOpen(false)
  }

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-3 left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto flex h-14 sm:h-16 max-w-5xl items-center justify-between gap-2 rounded-full border border-stone-200/90 bg-[#FAF8F4]/85 px-3 sm:px-5 shadow-[0_8px_30px_rgba(28,25,23,0.06)] backdrop-blur-xl transition-all">
        {/* Left: Brand */}
        <VektorLogo />

        {/* Center: Sliding Spring Pill Nav */}
        <nav className="hidden lg:flex items-center gap-0.5 text-[13px] font-medium text-stone-600">
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => handleLinkClick(link.href)}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors duration-200 whitespace-nowrap ${
                  active ? 'text-[#065F46] font-semibold' : 'hover:text-[#1C1917]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-emerald-950/10 border border-emerald-900/10"
                  />
                )}
                {active && (
                  <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#059669]" aria-hidden="true" />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Right: CTA & Mobile Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            asChild
            className="group h-9 sm:h-10 rounded-full bg-[#065F46] px-3.5 sm:px-5 text-xs sm:text-sm font-semibold text-[#FAF8F4] shadow-sm hover:bg-[#064E3B] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
          >
            <Link href="/assessment" className="inline-flex items-center gap-1.5">
              <span className="sm:hidden">Start</span>
              <span className="hidden sm:inline">Start Assessment</span>
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Button>

          <button
            className="rounded-full p-2 text-[#1C1917] hover:bg-stone-200/60 lg:hidden transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Floating Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto mx-auto mt-2 max-w-5xl max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl border border-stone-200/90 bg-[#FAF8F4]/95 p-4 shadow-xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col space-y-1 text-sm font-medium text-stone-700">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => handleLinkClick(link.href)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 transition-colors ${
                      active
                        ? 'bg-emerald-950/5 text-[#065F46] font-semibold'
                        : 'hover:bg-stone-200/50 hover:text-[#1C1917]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="h-2 w-2 rounded-full bg-[#059669]" />}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
