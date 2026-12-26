import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchPublishedGuides } from '@/lib/guides/queries'
import GuidesBrowser, { type LightGuide } from '@/components/guides/GuidesBrowser'
import { isPublicCategory } from '@/types/guides'
import { INTELLITRONICS_URL, shelfFor } from '@/lib/guides/shelves'
import { isTutorEnabled } from '@/lib/tutor/flag'
import { isExploreEnabled, isPodcastEnabled } from '@/lib/flags'
import { buttonVariants } from '@/components/ui/button'
import SignedOutOnly from '@/components/site/SignedOutOnly'

export const metadata: Metadata = {
  title: 'The library: free AI lessons in plain English · ET AI Academy',
  description:
    'Every ET AI Academy lesson in one place: AI basics, tools, business, relationships and health, each explained like you’re five.',
  alternates: { canonical: '/guides' },
}

interface PageProps {
  searchParams: { category?: string; tab?: string }
}

// Library surfaces. Explore and The O-Spot are parked behind flags (2026-12-02):
// while off they are never linked. Ask Ada stays behind TUTOR_ENABLED.
const CONTENT_TABS = [
  { key: 'guides', label: 'ELI5 Guides', href: '/guides' },
  { key: 'explore', label: 'Explore', href: '/explore' },
  { key: 'podcast', label: 'The O-Spot', href: '/podcast' },
  { key: 'ada', label: 'Ask Ada', href: '/tutor' },
] as const

export default async function AcademyPage({ searchParams }: PageProps) {
  const tutorEnabled = isTutorEnabled()
  const tabs = CONTENT_TABS.filter(
    (t) =>
      (t.key !== 'ada' || tutorEnabled) &&
      (t.key !== 'explore' || isExploreEnabled()) &&
      (t.key !== 'podcast' || isPodcastEnabled()),
  )
  const initialCategory =
    searchParams.category && searchParams.category !== 'manufacturing' && isPublicCategory(searchParams.category)
      ? searchParams.category
      : undefined

  const guides = await fetchPublishedGuides()
  // Guides in a hidden (confidential) category are never listed.
  // Factory lessons belong to Intellitronics and are not listed here either.
  const light: LightGuide[] = guides.flatMap((g) => {
    const shelf = shelfFor(g)
    return shelf && isPublicCategory(shelf) ? [{ ...g, category: shelf }] : []
  }).map((g) => ({
    id: g.id,
    title: g.title,
    tagline: g.tagline,
    emoji: g.emoji,
    slug: g.slug,
    category: g.category,
    difficulty: g.difficulty,
    chapterCount: g.chapters.length,
  }))

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
      <h1 className="ea-display text-5xl text-white sm:text-7xl">The library</h1>
      <p className="mt-5 max-w-xl text-xl leading-relaxed text-ea-body">
        {light.length > 0 ? `${light.length} lessons, ` : 'Lessons '}each one explained like you&apos;re five.
        Search, or pick a topic.
      </p>

      {/* Other surfaces, only when more than the library is switched on */}
      {tabs.length > 1 && (
        <nav aria-label="Academy sections" className="mt-8 flex flex-wrap gap-3">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={tab.key === 'guides' ? 'page' : undefined}
              className={buttonVariants({ variant: tab.key === 'guides' ? 'secondary' : 'outline', size: 'sm' })}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      )}

      <div className="mt-12">
        <GuidesBrowser guides={light} initialCategory={initialCategory} />
      </div>

      <p className="mt-16 text-lg text-ea-body">
        Work with machines, or train a crew?{' '}
        <a
          href={INTELLITRONICS_URL}
          className="inline-flex min-h-[48px] items-center font-bold text-white underline decoration-ea-gold decoration-2 underline-offset-4"
        >
          Go to Intellitronics Academy
        </a>
      </p>

      {/* One quiet next step, for visitors who are not signed in */}
      <SignedOutOnly>
      <div className="mt-24 flex flex-col items-start gap-6 border-t border-white/10 pt-12 sm:flex-row sm:items-center sm:justify-between">
        <p className="ea-heading text-2xl text-white sm:text-3xl">Want to save your progress?</p>
        <Link href="/signup" className={buttonVariants({ variant: 'outline' })}>
          Create a free account
        </Link>
      </div>
      </SignedOutOnly>
    </main>
  )
}
