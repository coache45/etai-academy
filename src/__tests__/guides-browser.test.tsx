import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import GuidesBrowser, { type LightGuide } from '@/components/guides/GuidesBrowser'

const guides: LightGuide[] = Array.from({ length: 8 }, (_, i) => ({
  id: `t${i}`,
  title: `Tool ${i}`,
  tagline: 'A line',
  emoji: '🔧',
  slug: `tool-${i}`,
  category: 'tools',
  difficulty: 'beginner',
  chapterCount: 5,
}))
const lessonLinks = (html: string) => html.match(/href="\/guides\/tool-\d"/g) ?? []

describe('library shelves', () => {
  it('previews six lessons and links to the full shelf', () => {
    const html = renderToStaticMarkup(<GuidesBrowser guides={guides} />)
    expect(lessonLinks(html)).toHaveLength(6)
    expect(html).toMatch(/<a[^>]*href="\/guides\?category=tools"[^>]*>See all 8<span class="sr-only"> Tools lessons<\/span><\/a>/)
  })

  it('links every lesson on the full shelf', () => {
    const html = renderToStaticMarkup(<GuidesBrowser guides={guides} initialCategory="tools" />)
    expect(lessonLinks(html)).toHaveLength(8)
  })
})
