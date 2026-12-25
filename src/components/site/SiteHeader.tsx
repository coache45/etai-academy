import Link from 'next/link'
import { OrbitMark } from '@/components/brand/PoweredByBadge'
import SiteNav from '@/components/site/SiteNav'
import AuthNavLink from '@/components/site/AuthNavLink'
import { getKitsMode } from '@/lib/kits'

/**
 * The one Academy header (2026-12-02), used on every public page via the root
 * layout. Three choices only: Guides, Learning Paths, Sign in / My progress.
 * Trainer Kits joins them when the kit shop is open to the viewer (src/lib/kits.ts).
 * Explore and The O-Spot are parked (src/lib/flags.ts) and never linked here.
 * On phones the nav links drop to their own full-width row so every tap
 * target stays at least 48px tall.
 */
export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/90 backdrop-blur supports-[backdrop-filter]:bg-black/75">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-5 sm:min-h-[80px] sm:px-8">
        <Link
          href="/"
          className="mr-auto flex min-h-[64px] items-center gap-3 rounded-full sm:min-h-[48px]"
          aria-label="ET AI Academy home"
        >
          <OrbitMark className="h-7 w-7 shrink-0 text-ea-gold" />
          <span className="text-xl font-extrabold tracking-[-0.03em] text-white">ET AI Academy</span>
        </Link>
        <SiteNav kitsMode={getKitsMode()} />
        <div className="order-2 sm:order-3 sm:ml-3">
          <AuthNavLink />
        </div>
      </div>
    </header>
  )
}
