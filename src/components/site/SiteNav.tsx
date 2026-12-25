'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { KitsMode } from '@/lib/kits'

const LINKS = [
  { href: '/guides', label: 'Guides' },
  { href: '/paths', label: 'Learning Paths' },
] as const
const KITS_LINK = { href: '/kits', label: 'Trainer Kits' } as const

/**
 * Whether to link the kit shop. Live: everyone. Test: only admins, so ask the
 * server, and only for people who are signed in. Off: never.
 */
function useKitsLink(mode: KitsMode, pathname: string): boolean {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (mode !== 'test') return
    let alive = true
    async function check() {
      const { data } = await createClient().auth.getSession()
      const res = data.session ? await fetch('/api/kits/access') : null
      const open = res?.ok ? (await res.json()).open === true : false
      if (alive) setIsAdmin(open)
    }
    check().catch(() => {
      if (alive) setIsAdmin(false)
    })
    return () => {
      alive = false
    }
  }, [mode, pathname])

  return mode === 'live' || (mode === 'test' && isAdmin)
}

/** Main nav links plus the ET AI World hub link; marks the current section with aria-current and a cyan underline. */
export default function SiteNav({ kitsMode }: { kitsMode: KitsMode }) {
  const pathname = usePathname() ?? ''
  const links = useKitsLink(kitsMode, pathname) ? [...LINKS, KITS_LINK] : LINKS
  return (
    <nav
      aria-label="Main"
      className="order-3 -mx-5 flex w-[calc(100%+2.5rem)] border-t border-white/10 sm:order-2 sm:mx-0 sm:w-auto sm:gap-1 sm:border-0"
    >
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-[52px] flex-1 items-center justify-center px-2 text-center text-base leading-tight font-bold transition-colors sm:min-h-[48px] sm:flex-none sm:rounded-full sm:px-4 ${
              active
                ? 'text-white underline decoration-ea-cyan decoration-[3px] underline-offset-4 sm:underline-offset-[10px]'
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
        className="flex min-h-[52px] flex-1 items-center justify-center px-2 text-center text-base leading-tight font-bold text-ea-gold transition-colors hover:text-white sm:min-h-[48px] sm:flex-none sm:rounded-full sm:px-4 sm:hover:bg-white/10"
      >
        ET AI World
      </a>
    </nav>
  )
}
