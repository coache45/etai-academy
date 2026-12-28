/**
 * Server-side data access for ELI5 guides.
 * Uses the admin client to bypass RLS for admin/generate operations.
 */
import { revalidateTag, unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import type { ELI5Guide, ELI5GuideInsert, ELI5GuideUpdate } from '@/types/guides'

const GUIDES_TAG = 'guides'
// Lessons edited straight in the database show up within this many seconds.
const GUIDES_SECONDS = 300

export type ListedGuide = Omit<ELI5Guide, 'chapters' | 'is_published' | 'created_at' | 'updated_at'> & {
  chapterCount: number
}

/**
 * Every published lesson without its text, newest first. Shared by all visitors.
 * Throws on a database error, so an empty list is never remembered.
 */
export const fetchPublishedGuides = unstable_cache(
  async (): Promise<ListedGuide[]> => {
    const { data, error } = await createAdminClient()
      .from('eli5_guides')
      .select('id, title, tagline, emoji, slug, category, difficulty, chapters')
      .eq('is_published', true)
      .order('created_at', { ascending: false })

    if (error || !data) throw new Error('Could not read the lesson list')
    return (data as unknown as ELI5Guide[]).map(({ chapters, ...guide }) => ({
      ...guide,
      chapterCount: chapters.length,
    }))
  },
  ['published-guides'],
  { tags: [GUIDES_TAG], revalidate: GUIDES_SECONDS }
)

const readGuide = unstable_cache(
  async (slug: string): Promise<ELI5Guide | null> => {
    const { data, error } = await createAdminClient()
      .from('eli5_guides')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle()

    if (error) throw new Error('Could not read the lesson')
    return data as unknown as ELI5Guide | null
  },
  ['published-guide'],
  { tags: [GUIDES_TAG], revalidate: GUIDES_SECONDS }
)

/** One published lesson, or null. A made-up address is answered from the list, without a database read. */
export async function fetchGuideBySlug(slug: string): Promise<ELI5Guide | null> {
  const listed = (await fetchPublishedGuides()).some((g) => g.slug === slug)
  return listed ? readGuide(slug) : null
}

/**
 * Published lessons for the sitemap. Throws on a database error, so crawlers
 * retry later instead of reading a sitemap with every lesson missing.
 */
export async function fetchSitemapGuides(): Promise<Array<Pick<ELI5Guide, 'slug' | 'category' | 'updated_at'>>> {
  const { data, error } = await createAdminClient()
    .from('eli5_guides')
    .select('slug, category, updated_at')
    .eq('is_published', true)
    .order('slug')

  if (error || !data) throw new Error('Could not read the lesson list for the sitemap')
  return data as unknown as Array<Pick<ELI5Guide, 'slug' | 'category' | 'updated_at'>>
}

export async function fetchAllGuides(): Promise<ELI5Guide[]> {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('eli5_guides')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error || !data) return []
  return data as unknown as ELI5Guide[]
}

export async function insertGuide(guide: ELI5GuideInsert): Promise<ELI5Guide | null> {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('eli5_guides')
    .insert(guide as Record<string, unknown>)
    .select('*')
    .single()

  if (error || !data) return null
  revalidateTag(GUIDES_TAG)
  return data as unknown as ELI5Guide
}

export async function updateGuide(id: string, updates: ELI5GuideUpdate): Promise<ELI5Guide | null> {
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('eli5_guides')
    .update(updates as Record<string, unknown>)
    .eq('id', id)
    .select('*')
    .single()

  if (error || !data) return null
  revalidateTag(GUIDES_TAG)
  return data as unknown as ELI5Guide
}

export async function deleteGuide(id: string): Promise<boolean> {
  const supabase = createAdminClient()

  const { error } = await supabase
    .from('eli5_guides')
    .delete()
    .eq('id', id)

  if (!error) revalidateTag(GUIDES_TAG)
  return !error
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
}
