'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { CATEGORY_CONFIG, DIFFICULTY_CONFIG } from '@/types/guides'
import type { GuideCategory, GuideDifficulty, PublicGuideCategory } from '@/types/guides'

/**
 * Client-side guide library browser: instant search, category chips with live
 * counts, and (in "All" view) guides organized into category sections instead
 * of one undifferentiated wall of cards. 132 lightweight rows — trivial to
 * filter in memory. 2026-12-02: each section previews 6 cards with a "See all"
 * link, so a first visit is not a wall of 130 cards. It is a real link because
 * search engines follow links, not buttons.
 */

export type LightGuide = {
  id: string
  title: string
  tagline: string
  emoji: string
  slug: string
  category: GuideCategory
  difficulty: GuideDifficulty
  chapterCount: number
}

// Cards per section before "See all": 6 on tablet/desktop, 3 on phones.
const SECTION_PREVIEW = 6
const SECTION_PREVIEW_PHONE = 3

function GuideCard({ guide }: { guide: LightGuide }) {
  const diff = DIFFICULTY_CONFIG[guide.difficulty]
  return (
    <Link href={`/guides/${guide.slug}`} className="ea-card group flex h-full flex-col p-8">
      <span className="text-4xl" aria-hidden="true">
        {guide.emoji}
      </span>
      <h3 className="ea-heading mt-6 text-[1.375rem] text-white">{guide.title}</h3>
      <p className="mt-3 flex-1 text-base leading-relaxed text-ea-body line-clamp-3">{guide.tagline}</p>
      <p className="mt-6 text-sm text-ea-muted">
        {diff.label}, {guide.chapterCount} {guide.chapterCount === 1 ? 'chapter' : 'chapters'}
      </p>
    </Link>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 text-base font-bold transition-colors ${
        active ? 'bg-ea-cyan text-black' : 'border border-white/20 text-white hover:border-white/60'
      }`}
    >
      {children}
    </button>
  )
}

export default function GuidesBrowser({
  guides,
  initialCategory,
}: {
  guides: LightGuide[]
  initialCategory?: PublicGuideCategory
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<PublicGuideCategory | 'all'>(initialCategory ?? 'all')

  const counts = useMemo(() => {
    const c = new Map<GuideCategory, number>()
    for (const g of guides) c.set(g.category, (c.get(g.category) ?? 0) + 1)
    return c
  }, [guides])

  // Categories that actually have guides, biggest sections first.
  const activeCategories = useMemo(
    () =>
      (Object.keys(CATEGORY_CONFIG) as PublicGuideCategory[])
        .filter((k) => (counts.get(k) ?? 0) > 0)
        .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0)),
    [counts]
  )

  const q = query.trim().toLowerCase()
  const filtered = useMemo(
    () =>
      guides.filter(
        (g) =>
          (category === 'all' || g.category === category) &&
          (!q || g.title.toLowerCase().includes(q) || g.tagline.toLowerCase().includes(q))
      ),
    [guides, category, q]
  )

  const grouped = category === 'all' && !q

  return (
    <div>
      {/* Search */}
      <div className="relative max-w-2xl">
        <label htmlFor="guide-search" className="sr-only">
          Search lessons
        </label>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-6 top-1/2 h-6 w-6 -translate-y-1/2 text-white/50"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id="guide-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lessons"
          className="h-16 w-full rounded-full border border-white/20 bg-ea-card pl-16 pr-6 text-lg text-white outline-none transition-[border-color,box-shadow] placeholder:text-white/45 focus:border-ea-cyan focus:shadow-glow-sm focus-visible:outline-none"
        />
      </div>

      {/* Topic chips with live counts */}
      <div role="group" aria-label="Filter by topic" className="mt-8 flex flex-wrap gap-3">
        <Chip active={category === 'all'} onClick={() => setCategory('all')}>
          All topics
        </Chip>
        {activeCategories.map((key) => (
          <Chip key={key} active={category === key} onClick={() => setCategory(category === key ? 'all' : key)}>
            {CATEGORY_CONFIG[key].label}
            <span className={category === key ? 'text-black/60' : 'text-ea-muted'}>{counts.get(key)}</span>
          </Chip>
        ))}
      </div>

      {/* Results */}
      <div className="mt-16">
        {filtered.length === 0 ? (
          <div className="ea-card p-12">
            <h2 className="ea-heading text-2xl text-white">
              {guides.length === 0 ? 'The library didn’t load' : 'Nothing matches that yet'}
            </h2>
            <p className="mt-3 text-lg text-ea-body">
              {guides.length === 0
                ? 'Refresh the page to try again.'
                : 'Try a different word, or clear the search to see every lesson.'}
            </p>
            {q && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-8 inline-flex min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white hover:bg-white hover:text-black"
              >
                Clear search
              </button>
            )}
          </div>
        ) : grouped ? (
          <div className="space-y-24">
            {activeCategories.map((key) => {
              const cfg = CATEGORY_CONFIG[key]
              const items = filtered.filter((g) => g.category === key)
              if (items.length === 0) return null
              return (
                <section key={key} aria-labelledby={`cat-${key}`}>
                  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                    <h2 id={`cat-${key}`} className="ea-heading text-3xl text-white sm:text-4xl">
                      {cfg.label}
                    </h2>
                    {items.length > SECTION_PREVIEW_PHONE && (
                      <Link
                        href={`/guides?category=${key}`}
                        onClick={(e) => {
                          // A new-tab click leaves this page as it is. Otherwise show the
                          // shelf now, even when the address already names this topic.
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                          setCategory(key)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        className={`${
                          items.length > SECTION_PREVIEW ? 'inline-flex' : 'inline-flex sm:hidden'
                        } min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-black`}
                      >
                        See all {items.length}
                        <span className="sr-only"> {cfg.label} lessons</span>
                      </Link>
                    )}
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                    {items.slice(0, SECTION_PREVIEW).map((g, i) => (
                      <div key={g.id} className={i >= SECTION_PREVIEW_PHONE ? 'max-sm:hidden' : undefined}>
                        <GuideCard guide={g} />
                      </div>
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        ) : (
          <>
            <p className="mb-8 text-lg text-ea-body" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'lesson' : 'lessons'}
              {q ? ` matching “${query.trim()}”` : ''}
              {category !== 'all' ? ` in ${CATEGORY_CONFIG[category].label}` : ''}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filtered.map((g) => (
                <GuideCard key={g.id} guide={g} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
