'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/guides', label: 'Guides' },
  { href: '/paths', label: 'Learning Paths' },
] as const

/** Main nav links plus the ET AI World hub link; marks the current section with aria-current and a cyan underline. */
export default function SiteNav() {
  const pathname = usePathname() ?? ''
  return (
    <nav
      aria-label="Main"
      className="order-3 -mx-5 flex w-[calc(100%+2.5rem)] border-t border-white/10 sm:order-2 sm:mx-0 sm:w-auto sm:gap-1 sm:border-0"
    >
      {LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-[52px] flex-1 items-center justify-center px-5 text-base font-bold transition-colors sm:min-h-[48px] sm:flex-none sm:rounded-full ${
              active
                ? 'text-white underline decoration-ea-cyan decoration-[3px] underline-offset-[10px]'
                : 'text-white/75 hover:text-white sm:hover:bg-white/10'
            }`}
          >
            {label}
          </Link>
        )
      })}
      {/* Parent hub (2026-12-06): the way back to etaiworld.ai from every Academy page. */}
      <a
        href="https://etaiworld.ai"
        className="flex min-h-[52px] flex-1 items-center justify-center px-5 text-base font-bold text-ea-gold transition-colors hover:text-white sm:min-h-[48px] sm:flex-none sm:rounded-full sm:hover:bg-white/10"
      >
        ET AI World
      </a>
    </nav>
  )
}
