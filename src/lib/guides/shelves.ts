import type { GuideCategory } from '@/types/guides'

/**
 * Which school a lesson belongs to (Ernest, 2026-12-26).
 * ET AI Academy: learning for yourself, your family or your own business.
 * Intellitronics Academy: working with machines, or training a crew.
 *
 * Factory lessons keep their address here, so old links and saved progress
 * still work, but the library no longer lists them and each one points to
 * Intellitronics. To list one here again, give it a shelf in STAYS_HERE.
 */
export const INTELLITRONICS_URL = 'https://intellitronics.ai/lessons'

/** Lessons filed under manufacturing that are really about home or a small business. */
const STAYS_HERE: Record<string, GuideCategory> = {
  '3d-printing-building-stuff-layer-by-layer': 'tools',
  '3d-printing-magic': 'tools',
  'inventory-management-knowing-what-you-have': 'business',
  'supply-chain-how-stuff-gets-from-there-to-here': 'business',
  'supply-chain-magic-how-your-coffee-mug-travels-the-world': 'business',
}

/** The closest free Intellitronics lesson, where there is one. */
const NEXT_LESSON: Record<string, { path: string; title: string }> = {
  'ai-quality-inspection-when-smart-cameras-replace-human-eyes': { path: 'industrial-ai-ml-bronze', title: 'AI on the plant floor' },
  'digital-twins-your-factorys-virtual-mirror': { path: 'iiot-edge-digital-twin-bronze', title: 'Connected machines' },
  'iot-on-the-factory-floor-when-machines-start-gossiping': { path: 'iiot-edge-digital-twin-bronze', title: 'Connected machines' },
  'lean-manufacturing-doing-more-with-less': { path: 'ci-foundations-bronze', title: 'Lean, 5S and the 8 wastes' },
  'lean-manufacturing-stop-wasting-time-and-money': { path: 'ci-foundations-bronze', title: 'Lean, 5S and the 8 wastes' },
  'six-sigma-quality-control-for-real-people': { path: 'ci-dmaic-silver', title: 'DMAIC basics' },
}

type Filed = { slug: string; category: GuideCategory }

/** The shelf a lesson sits on in this library, or null when it belongs to Intellitronics. */
export function shelfFor({ slug, category }: Filed): GuideCategory | null {
  if (category !== 'manufacturing') return category
  return STAYS_HERE[slug] ?? null
}

/** Where a factory lesson continues, or null when the lesson belongs here. */
export function intellitronicsNext(guide: Filed): { href: string; title: string | null } | null {
  if (shelfFor(guide) !== null) return null
  const next = NEXT_LESSON[guide.slug]
  return next
    ? { href: `${INTELLITRONICS_URL}/${next.path}`, title: next.title }
    : { href: INTELLITRONICS_URL, title: null }
}
