import Link from 'next/link'
import PoweredByBadge from '@/components/brand/PoweredByBadge'

/** ET AI's own accounts. The podcast's accounts live in src/lib/podcast/config.ts. */
const SOCIAL_LINKS = [
  { name: 'TikTok', href: 'https://www.tiktok.com/@etaiworld.ai' },
  { name: 'Instagram', href: 'https://www.instagram.com/etaiworld.ai/' },
  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61597207954649' },
]

/** The one Academy footer (2026-12-02): tagline, the way back to etaiworld.ai, Trust, the badge. */
export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/10 sm:mt-32">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-14 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <p className="ea-heading text-3xl text-white sm:text-4xl">Bringing AI Down to Earth</p>
          <p className="mt-3 text-base text-ea-muted">The AI Academy by ET AI. Lessons are free while in beta.</p>
          <nav aria-label="Follow ET AI" className="mt-4 flex flex-wrap items-center gap-x-6">
            {SOCIAL_LINKS.map(({ name, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center text-base font-bold text-white/80 underline-offset-4 hover:text-white hover:underline"
              >
                {name}
              </a>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://www.etaiworld.ai"
            className="inline-flex min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-black"
          >
            Visit etaiworld.ai
          </a>
          <Link
            href="/trust"
            className="inline-flex min-h-[48px] items-center rounded-full px-1 text-base font-bold text-white/80 underline-offset-4 hover:text-white hover:underline sm:px-5"
          >
            Trust &amp; privacy
          </Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col-reverse items-start gap-4 border-t border-white/10 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-sm text-ea-muted">&copy; {new Date().getFullYear()} ET AI, LLC. Charlotte, North Carolina.</p>
        <PoweredByBadge variant="dark" className="min-h-[48px] px-5 text-sm" />
      </div>
    </footer>
  )
}
