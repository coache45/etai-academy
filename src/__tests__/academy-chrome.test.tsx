/**
 * Chrome regression guard — the Academy is a sovereign app (2026-07-20).
 * Renders `/`, `/guides`, `/login` and the 404 page inside the root layout and checks the
 * page frame (brand, nav, footer, links) is Academy-only: no "ET AI ONE"
 * branding, no Dashboard nav, no links to the retired ONE Health routes.
 * ONE Health is a separate app; `/` may link OUT to it from the Ecosystem
 * card, and that is the only place the name is allowed.
 */
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'

// --- Boundary mocks: no network, no WebGL, no Next runtime -----------------
vi.mock('next/font/google', () => ({ Inter: () => ({ className: 'inter' }) }))
// usePathname: the shared header (SiteNav) marks the current section.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}))
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: {} }) }))
vi.mock('@/lib/guides/queries', () => ({
  fetchPublishedGuides: async () => [
    {
      id: 'g1',
      title: 'What is AI?',
      tagline: 'A computer that learns from examples.',
      emoji: '🤖',
      slug: 'what-is-ai',
      category: 'ai_basics',
      difficulty: 'beginner',
      chapters: [],
    },
  ],
}))
vi.mock('@/components/fx/ImmersiveHero', () => ({
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}))
vi.mock('@/components/fx/Reveal', () => ({
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}))
vi.mock('@/components/landing/AdaLandingDemo', () => ({ default: () => null }))

import RootLayout from '@/app/layout'
import HomePage from '@/app/page'
import GuidesPage from '@/app/guides/page'
import LoginPage from '@/app/(auth)/login/page'
import NotFound from '@/app/not-found'
import { buttonVariants } from '@/components/ui/button'
import PodcastPage from '@/app/podcast/page'
import ExplorePage from '@/app/explore/page'
import { isExploreEnabled, isPodcastEnabled } from '@/lib/flags'
import { LEARNING_PATHS, stepHref } from '@/lib/paths'

const OLD_PALETTE = /#F5C842|#1E6FBF|#F8F9FA/i
// The pre-2026-12-02 Academy skin: navy-on-cream. Replaced by the etaiworld.ai look
// (black, white type, cyan pills); navy survives only inside the PoweredByBadge.
const CREAM_SKIN = /#FBF8F1/i

const ONE_HEALTH_APP = 'https://etai-one-health.vercel.app'

function render(page: ReactElement) {
  return renderToStaticMarkup(<RootLayout>{page}</RootLayout>)
}

/** Remove the one allowed outbound ONE Health link (an <a> to the separate app). */
function withoutOutboundOneHealthLink(html: string) {
  const escaped = ONE_HEALTH_APP.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return html.replace(new RegExp(`<a[^>]*href="${escaped}[^"]*"[\\s\\S]*?</a>`, 'g'), '')
}

const routes: Array<[string, () => Promise<string>]> = [
  ['/', async () => render(<HomePage />)],
  ['/guides', async () => render(await GuidesPage({ searchParams: Promise.resolve({}) }))],
  ['/login', async () => render(<LoginPage />)],
  ['/not-found', async () => render(<NotFound />)],
]

describe.each(routes)('%s chrome', (_route, renderRoute) => {
  it('shows the Academy brand and the Extraterrestrial AI footer', async () => {
    const html = await renderRoute()
    expect(html).toMatch(/ET AI(<\/span>\s*<span[^>]*>| )Academy/)
    expect(html).toContain('Extraterrestrial AI')
    // 2026-12-02 redesign: the page palette moved to black + cyan (Tailwind `ea-*`
    // tokens), so we no longer assert navy/gold hexes in the page. The badge keeps
    // its brand colours, and the footer must carry the way back to etaiworld.ai.
    expect(html).toContain('Bringing AI Down to Earth')
    expect(html).toContain('href="https://www.etaiworld.ai"')
    expect(html).toContain('href="/trust"')
    expect(html).toContain('href="https://www.tiktok.com/@etaiworld.ai"')
    expect(html).toContain('href="https://www.instagram.com/etaiworld.ai/"')
    expect(html).toContain('href="https://www.facebook.com/profile.php?id=61597207954649"')
  })

  it('uses the shared header: Guides and Learning Paths, big tap targets', async () => {
    const html = await renderRoute()
    expect(html).toMatch(/<nav aria-label="Main"[\s\S]*?href="\/guides"[\s\S]*?>Guides<\/a>[\s\S]*?href="\/paths"[\s\S]*?>Learning Paths<\/a>/)
    expect(html).toMatch(/<a(?=[^>]*href="\/login")(?=[^>]*min-h-\[48px\])[^>]*>Sign in<\/a>/)
    // exactly one site header and one site footer per page
    expect(html.match(/<header/g)?.length).toBe(1)
    expect(html.match(/<footer/g)?.length).toBe(1)
  })

  it('has no navy-on-cream page skin left', async () => {
    const html = await renderRoute()
    expect(html).not.toMatch(CREAM_SKIN)
  })

  it('does not link out to the ONE Health app from /', async () => {
    const html = await renderRoute()
    expect(html).not.toContain(ONE_HEALTH_APP)
    expect(html).not.toMatch(/ONE Health/i)
  })

  it('has no ONE Health chrome', async () => {
    const html = withoutOutboundOneHealthLink(await renderRoute())
    expect(html).not.toMatch(/ET AI ONE/i)
    expect(html).not.toMatch(/ONE Health/i)
    expect(html).not.toMatch(/>\s*Dashboard\s*</i)
    expect(html).not.toMatch(/href="\/(dashboard|health|coach|studio|couples)(\/|")/)
    // Old ONE Health palette (gold #F5C842, signal blue #1E6FBF, gray #F8F9FA)
    expect(html).not.toMatch(OLD_PALETTE)
  })
})

describe.each(routes)('%s hidden entry points (TUTOR_ENABLED unset)', (_route, renderRoute) => {
  it('shows no Ask Ada entry point and no confidential category', async () => {
    delete process.env.TUTOR_ENABLED
    const html = await renderRoute()
    expect(html).not.toMatch(/Ask Ada/)
    expect(html).not.toMatch(/href="\/tutor"/)
    expect(html).not.toMatch(/guardian/i)
  })
})

describe('/ Ecosystem card', () => {
  // Ernest 2026-12-02: ONE Health card removed from the Academy home (separate login, separate app).
  it('no longer lists ONE Health', async () => {
    const html = render(<HomePage />)
    expect(html).not.toContain(ONE_HEALTH_APP)
  })
})

describe('Button variants', () => {
  // Updated 2026-12-02: the rule is now the etaiworld.ai palette. No variant may use
  // the retired ONE Health colours, the old navy/cream skin, or gold as a button fill
  // (gold is a logo accent only). `gold` survives as an alias of the cyan primary.
  it.each(['default', 'primary', 'gold', 'outline', 'secondary', 'link'] as const)(
    '%s uses the Academy palette only',
    (variant) => {
      const cls = buttonVariants({ variant })
      expect(cls).not.toMatch(OLD_PALETTE)
      expect(cls).not.toMatch(/#1B2A4A|#FBF8F1/i)
      expect(cls).not.toMatch(/bg-\[#C9A84C\]|bg-ea-gold/)
    },
  )

  it('primary is a cyan pill with black text; outline is white', () => {
    expect(buttonVariants()).toMatch(/bg-ea-cyan/)
    expect(buttonVariants()).toMatch(/text-black/)
    expect(buttonVariants()).toMatch(/rounded-full/)
    expect(buttonVariants({ variant: 'gold' })).toBe(buttonVariants({ variant: 'primary' }))
    expect(buttonVariants({ variant: 'outline' })).toMatch(/border-white/)
  })

  it.each(['default', 'sm', 'lg'] as const)('size %s is at least 48px tall with 16px+ text', (size) => {
    const cls = buttonVariants({ size })
    expect(cls).toMatch(/min-h-\[(48|56)px\]/)
    expect(cls).toMatch(/text-(base|lg)/)
  })
})

describe('Parked surfaces (PODCAST_ENABLED / EXPLORE_ENABLED unset)', () => {
  const linkedRoutes: Array<[string, () => Promise<string>]> = [
    ['/', async () => render(<HomePage />)],
    ['/guides', async () => render(await GuidesPage({ searchParams: Promise.resolve({}) }))],
  ]

  it.each(linkedRoutes)('%s does not link to /podcast or /explore', async (_r, renderRoute) => {
    delete process.env.PODCAST_ENABLED
    delete process.env.EXPLORE_ENABLED
    const html = await renderRoute()
    expect(html).not.toMatch(/href="\/podcast/)
    expect(html).not.toMatch(/href="\/explore/)
    expect(html).not.toMatch(/O-Spot/)
  })

  it('flags default to off and turn on only for the exact string "true"', () => {
    delete process.env.PODCAST_ENABLED
    delete process.env.EXPLORE_ENABLED
    expect(isPodcastEnabled()).toBe(false)
    expect(isExploreEnabled()).toBe(false)
    process.env.PODCAST_ENABLED = '1'
    process.env.EXPLORE_ENABLED = 'TRUE'
    expect(isPodcastEnabled()).toBe(false)
    expect(isExploreEnabled()).toBe(false)
    process.env.PODCAST_ENABLED = 'true'
    process.env.EXPLORE_ENABLED = 'true'
    expect(isPodcastEnabled()).toBe(true)
    expect(isExploreEnabled()).toBe(true)
    delete process.env.PODCAST_ENABLED
    delete process.env.EXPLORE_ENABLED
  })

  it('/podcast and /explore 404 while their flags are off', async () => {
    delete process.env.PODCAST_ENABLED
    delete process.env.EXPLORE_ENABLED
    await expect(PodcastPage()).rejects.toThrow('NEXT_NOT_FOUND')
    await expect(ExplorePage()).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('path steps that live under /explore are unlinked while it is off', () => {
    for (const path of LEARNING_PATHS) {
      for (const step of path.steps) {
        const href = stepHref(step, false)
        if (step.type === 'content') expect(href).toBeNull()
        else expect(href).toBe(`/guides/${step.slug}`)
      }
    }
    expect(stepHref({ type: 'content', slug: 'x', title: 'x' }, true)).toBe('/explore/x')
  })
})

describe('/ landing', () => {
  it('has one primary action in the hero and the calm sections', () => {
    delete process.env.TUTOR_ENABLED
    const html = render(<HomePage />)
    expect(html).toContain('AI, explained like you&#x27;re five.')
    expect(html).toMatch(/<a(?=[^>]*href="\/guides")(?=[^>]*bg-ea-cyan)[^>]*>Start reading<\/a>/)
    // v2 (2026-12-02): the secondary hero action scrolls to the audience cards.
    expect(html).toMatch(/<a(?=[^>]*href="#who")(?=[^>]*border-white)[^>]*>Find your path<\/a>/)
    for (const t of ['AI Basics', 'Tools', 'Business', 'Relationships', 'Health']) {
      expect(html).toContain(`>${t}</span>`)
    }
    expect(html).not.toMatch(/category=manufacturing/)
    expect(html).toContain('href="https://intellitronics.ai/lessons"')
    expect(html).toContain('Start here')
  })

  it('has no Ask Ada, no guardian, no ONE Health, no ecosystem or O-Spot clutter', () => {
    delete process.env.TUTOR_ENABLED
    const html = render(<HomePage />)
    expect(html).not.toMatch(/Ask Ada/)
    expect(html).not.toMatch(/guardian/i)
    expect(html).not.toMatch(/ONE Health/i)
    expect(html).not.toMatch(/Language Academy|AETHELFORGE|Earth Station|holo-badge/)
  })
})
