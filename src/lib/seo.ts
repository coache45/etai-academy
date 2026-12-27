/**
 * Search and link-preview details (Search LFG 1, 2026-12-26).
 * One place for the site address, page titles and lesson descriptions.
 */
import type { Metadata } from 'next'
import { isPublicCategory } from '@/types/guides'
import type { ELI5Guide, PublicGuideCategory } from '@/types/guides'

/** The one public address. Copies such as etai-academy.vercel.app point here. */
export const SITE_URL = 'https://academy.etaiworld.ai'
export const SITE_NAME = 'ET AI Academy'

/** Lesson tagline as a full sentence, then what the page is. */
export function guideDescription(tagline: string): string {
  const line = tagline.trim()
  const lead = !line || /[.!?]$/.test(line) ? line : `${line}.`
  return `${lead} A plain-English lesson from ${SITE_NAME}.`.trim()
}

type GuideForSearch = Pick<ELI5Guide, 'title' | 'tagline' | 'slug' | 'category' | 'is_published'>

export function guideMetadata(guide: GuideForSearch | null): Metadata {
  // A missing, unpublished or hidden lesson keeps the site title and stays out of search.
  if (!guide || !guide.is_published || !isPublicCategory(guide.category)) {
    return { robots: { index: false } }
  }

  const path = `/guides/${guide.slug}`
  const description = guideDescription(guide.tagline)

  return {
    title: `${guide.title} · ${SITE_NAME}`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: guide.title,
      description,
      type: 'article',
      url: path,
      siteName: SITE_NAME,
    },
    twitter: { card: 'summary_large_image', title: guide.title, description },
  }
}

const LIBRARY = {
  title: `The library: free AI lessons in plain English · ${SITE_NAME}`,
  description:
    'Every ET AI Academy lesson in one place: AI basics, tools, business, relationships and health, each explained like you’re five.',
}

/**
 * The five main shelves. Each lists every lesson on its topic, while /guides
 * previews only a few, so each is its own page for search.
 */
const SHELVES: Partial<Record<PublicGuideCategory, { title: string; description: string }>> = {
  ai_basics: {
    title: 'AI Basics: free lessons in plain English',
    description: 'What AI is, how it works, and where it gets things wrong.',
  },
  tools: {
    title: 'AI tools: free lessons in plain English',
    description: 'Apps worth knowing, and how to get real work done with them.',
  },
  business: {
    title: 'AI for small business: free lessons',
    description: 'Test an idea, find customers and save time with AI.',
  },
  relationships: {
    title: 'Relationships: free lessons in plain English',
    description: 'Simple ways to talk, listen and connect better.',
  },
  health: {
    title: 'Health: free lessons in plain English',
    description: 'Sleep, stress and everyday habits, explained simply.',
  },
}

/** Any other or unknown topic counts as the library page itself. */
export function libraryMetadata(category?: string | string[]): Metadata {
  const shelf =
    typeof category === 'string' && Object.hasOwn(SHELVES, category)
      ? SHELVES[category as PublicGuideCategory]
      : undefined
  if (!shelf) return { ...LIBRARY, alternates: { canonical: '/guides' } }
  return {
    title: `${shelf.title} · ${SITE_NAME}`,
    description: shelf.description,
    alternates: { canonical: `/guides?category=${category}` },
  }
}
