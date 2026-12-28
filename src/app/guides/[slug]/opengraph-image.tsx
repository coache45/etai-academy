import { fetchGuideBySlug } from '@/lib/guides/queries'
import { OG_SIZE, ogCard } from '@/lib/og-card'
import { isPublicCategory } from '@/types/guides'

export const alt = 'A plain-English lesson from ET AI Academy'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const guide = await fetchGuideBySlug((await params).slug)
  if (!guide || !guide.is_published || !isPublicCategory(guide.category)) {
    return ogCard({ title: 'ET AI Academy', line: 'Plain-English lessons on AI and everyday life.' })
  }
  return ogCard({ title: guide.title, line: guide.tagline })
}
