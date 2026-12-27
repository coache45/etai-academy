import { afterEach, describe, expect, it, vi } from 'vitest'

const fetchSitemapGuides = vi.fn()
vi.mock('@/lib/guides/queries', () => ({ fetchSitemapGuides: () => fetchSitemapGuides() }))

import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { guideDescription, guideMetadata, libraryMetadata } from '@/lib/seo'

const guide = {
  title: 'Why AI Hallucinates',
  tagline: 'How to spot made-up answers',
  slug: 'why-ai-hallucinates',
  category: 'ai_basics' as const,
  is_published: true,
}

afterEach(() => fetchSitemapGuides.mockReset())

describe('lesson search details', () => {
  it('gives each lesson its own title, description and address', () => {
    const m = guideMetadata(guide)
    expect(m.title).toBe('Why AI Hallucinates · ET AI Academy')
    expect(m.description).toBe('How to spot made-up answers. A plain-English lesson from ET AI Academy.')
    expect(m.alternates?.canonical).toBe('/guides/why-ai-hallucinates')
    expect(m.openGraph?.title).toBe('Why AI Hallucinates')
  })

  it.each(['Ready.', 'Ready?', 'Ready!'])('does not double the punctuation in %s', (tagline) => {
    expect(guideDescription(tagline)).toBe(`${tagline} A plain-English lesson from ET AI Academy.`)
  })

  it.each([null, { ...guide, is_published: false }, { ...guide, category: 'guardian' as const }])(
    'keeps missing, unpublished and hidden lessons out of search and names nothing',
    (g) => {
      expect(guideMetadata(g)).toEqual({ robots: { index: false } })
    },
  )
})

describe('library and topic shelves', () => {
  const topics = ['ai_basics', 'tools', 'business', 'relationships', 'health']

  it.each(topics)('%s is its own page for search', (key) => {
    expect(libraryMetadata(key).alternates?.canonical).toBe(`/guides?category=${key}`)
  })

  it('gives every shelf and the library a different title and description', () => {
    const all = [undefined, ...topics].map((k) => libraryMetadata(k))
    expect(new Set(all.map((m) => m.title)).size).toBe(6)
    expect(new Set(all.map((m) => m.description)).size).toBe(6)
  })

  it.each([undefined, 'sleep', 'manufacturing', 'guardian', 'nope', 'toString', ['tools', 'health']])(
    'treats %s as the library page',
    (key) => {
      expect(libraryMetadata(key).alternates?.canonical).toBe('/guides')
    },
  )
})

describe('sitemap and robots', () => {
  it('lists public lessons and leaves hidden categories out', async () => {
    fetchSitemapGuides.mockResolvedValue([
      { slug: 'a', category: 'ai_basics', updated_at: '2026-03-24' },
      { slug: 'secret', category: 'guardian', updated_at: '2026-03-24' },
    ])
    const urls = (await sitemap()).map((e) => e.url)
    expect(urls).toContain('https://academy.etaiworld.ai/guides/a')
    expect(urls.join()).not.toContain('secret')
    expect(urls.join()).not.toMatch(/\/(kits|me|cert|share|tutor)/)
  })

  it('fails loudly instead of publishing a sitemap with no lessons', async () => {
    fetchSitemapGuides.mockRejectedValue(new Error('down'))
    await expect(sitemap()).rejects.toThrow()
  })

  it('points crawlers to the sitemap and away from private pages', () => {
    const r = robots()
    expect(r.sitemap).toBe('https://academy.etaiworld.ai/sitemap.xml')
    for (const rule of r.rules as Array<{ disallow: string[] }>) expect(rule.disallow).toContain('/me')
  })
})
