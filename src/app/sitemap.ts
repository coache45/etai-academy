import type { MetadataRoute } from 'next'
import { fetchSitemapGuides } from '@/lib/guides/queries'
import { SITE_URL } from '@/lib/seo'
import { isPublicCategory } from '@/types/guides'

// Read at request time, so a new lesson appears without a redeploy.
export const dynamic = 'force-dynamic'

const PAGES = ['', '/guides', '/paths', '/trust']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const guides = await fetchSitemapGuides()
  return [
    ...PAGES.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...guides
      .filter((g) => isPublicCategory(g.category))
      .map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated_at })),
  ]
}
