import { describe, expect, it } from 'vitest'
import { INTELLITRONICS_URL, intellitronicsNext, shelfFor } from '@/lib/guides/shelves'

describe('which school a lesson belongs to', () => {
  it('leaves every other shelf alone', () => {
    const guide = { slug: 'why-ai-hallucinates-and-how-to-catch-it', category: 'ai_basics' } as const
    expect(shelfFor(guide)).toBe('ai_basics')
    expect(intellitronicsNext(guide)).toBeNull()
  })

  it('sends factory lessons to Intellitronics, to the matching lesson when there is one', () => {
    const plc = { slug: 'plcs-for-beginners-the-brains-of-the-factory-floor', category: 'manufacturing' } as const
    expect(shelfFor(plc)).toBeNull()
    expect(intellitronicsNext(plc)).toEqual({ href: INTELLITRONICS_URL, title: null })
    const lean = { slug: 'lean-manufacturing-doing-more-with-less', category: 'manufacturing' } as const
    expect(intellitronicsNext(lean)?.href).toBe(`${INTELLITRONICS_URL}/ci-foundations-bronze`)
  })

  it('keeps home and small-business lessons here on their own shelf', () => {
    const printing = { slug: '3d-printing-magic', category: 'manufacturing' } as const
    expect(shelfFor(printing)).toBe('tools')
    expect(intellitronicsNext(printing)).toBeNull()
  })
})
