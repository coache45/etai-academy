/**
 * Search and link-preview details (Search LFG 1, 2026-12-26).
 * One place for the site address, page titles and lesson descriptions.
 */
import type { Metadata } from 'next'
import { isPublicCategory } from '@/types/guides'
import type { ELI5Guide } from '@/types/guides'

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
