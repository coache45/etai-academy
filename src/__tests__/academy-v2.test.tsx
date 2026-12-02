/**
 * Academy v2 (2026-12-02): audience cards, hero CTAs, in-app browser notice,
 * reduced-motion hooks, phi/Fibonacci tokens and the /paths "mostly openable" rule.
 */
import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}))
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: {} }) }))
vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
}))
vi.mock('@/components/landing/AdaLandingDemo', () => ({ default: () => null }))

import HomePage from '@/app/page'
import PathsPage from '@/app/paths/page'
import PoweredByBadge from '@/components/brand/PoweredByBadge'
import { detectInAppBrowser, inAppBrowserMessage } from '@/lib/auth/inAppBrowser'
import { LEARNING_PATHS, MIN_OPENABLE_STEPS, reachableSteps, visiblePaths } from '@/lib/paths'
import { CATEGORY_CONFIG } from '@/types/guides'
import tailwindConfig from '../../tailwind.config'

const UA = {
  tiktokAndroid:
    'Mozilla/5.0 (Linux; Android 13; SM-G991U Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36 trill_340203 JsSdk/1.0 NetType/WIFI Channel/googleplay AppName/musical_ly app_version/34.2.3 ByteLocale/en BytedanceWebview/d8a21c6',
  tiktokIOS:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_33.1.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/en Region/US',
  instagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 307.0.0.34.111 (iPhone15,3; iOS 17_1; en_US; en; scale=3.00; 1290x2796; 532277048)',
  facebook:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/441.0.0.33.113;FBBV/543147385;FBDV/iPhone15,3;FBMD/iPhone;FBSN/iOS;FBSV/17.1;FBSS/3;FBCR/;FBID/phone;FBLC/en_US;FBOP/80]',
  androidWebview:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UD1A.230805.019; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.193 Mobile Safari/537.36',
  safariIOS:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
  chromeAndroid:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.193 Mobile Safari/537.36',
  chromeDesktop:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

describe('detectInAppBrowser', () => {
  it.each([
    ['tiktokAndroid', 'TikTok'],
    ['tiktokIOS', 'TikTok'],
    ['instagram', 'Instagram'],
    ['facebook', 'Facebook'],
  ] as const)('%s -> %s', (key, app) => {
    expect(detectInAppBrowser(UA[key])).toEqual({ app })
  })

  it('flags a generic Android webview without naming an app', () => {
    expect(detectInAppBrowser(UA.androidWebview)).toEqual({ app: null })
  })

  it.each(['safariIOS', 'chromeAndroid', 'chromeDesktop'] as const)('%s is a normal browser', (key) => {
    expect(detectInAppBrowser(UA[key])).toBeNull()
  })

  it('handles empty input', () => {
    expect(detectInAppBrowser('')).toBeNull()
    expect(detectInAppBrowser(undefined)).toBeNull()
  })

  it('names the app and points to email', () => {
    const msg = inAppBrowserMessage({ app: 'TikTok' })
    expect(msg).toContain("You're in TikTok's browser.")
    expect(msg).toContain("Google sign-in won't work here")
    expect(msg).toContain("'Open in browser'")
    expect(msg).toContain('use email below')
    expect(inAppBrowserMessage({ app: null })).toContain("an app's built-in browser")
  })
})

describe('/ landing v2', () => {
  const html = () => {
    delete process.env.TUTOR_ENABLED
    return renderToStaticMarkup(<HomePage />)
  }

  it('hero CTAs: Start reading -> /guides (pulsing cyan), Find your path -> #who', () => {
    const h = html()
    expect(h).toMatch(/<a(?=[^>]*href="\/guides")(?=[^>]*bg-ea-cyan)(?=[^>]*ea-pulse)[^>]*>Start reading<\/a>/)
    expect(h).toMatch(/<a(?=[^>]*href="#who")[^>]*>Find your path<\/a>/)
    expect(h).toContain('id="who"')
    expect(h).toContain('For moms building a business, curious kids, workers leveling up')
  })

  it('shows the four audience cards, each linking to a real guide shelf', () => {
    const h = html()
    const expected: Array<[string, string]> = [
      ['Moms building a business', 'business'],
      ['Kids who love cool stuff', 'ai_basics'],
      ['Workers leveling up', 'manufacturing'],
      ['Electronics fans', 'tools'],
    ]
    const cards = h.match(/<a[^>]*data-audience="[^"]+"[\s\S]*?<\/a>/g) ?? []
    expect(cards).toHaveLength(4)
    expected.forEach(([title, key], i) => {
      expect(Object.keys(CATEGORY_CONFIG)).toContain(key)
      expect(cards[i]).toContain(`href="/guides?category=${key}"`)
      expect(cards[i]).toContain(`>${title}</h3>`)
      expect(cards[i]).toMatch(/<svg[^>]*role="img"/)
    })
  })

  it('hero visual and reveals carry the reduced-motion hooks', () => {
    const h = html()
    expect(h).toContain('data-motion="orbit"')
    expect(h).toMatch(/class="ea-orbit [^"]*motion-reduce:animate-none/)
    expect(h).toMatch(/class="ea-orbit-counter [^"]*motion-reduce:animate-none/)
    expect(h).toContain('<canvas')
    expect((h.match(/data-reveal="true"/g) ?? []).length).toBeGreaterThanOrEqual(10)
    const css = readFileSync(path.resolve(__dirname, '../app/globals.css'), 'utf8')
    const blocks = css.split('@media (prefers-reduced-motion: reduce)').slice(1)
    const reduced = blocks.find((b) => b.includes('.ea-pulse')) ?? ''
    expect(reduced).toMatch(/\.ea-pulse, \.ea-orbit, \.ea-orbit-counter \{ animation: none !important; \}/)
    expect(reduced).toMatch(/\[data-reveal\] \{ transition: none !important; \}/)
  })

  it('never mentions parked or confidential names', () => {
    const h = html()
    expect(h).not.toMatch(/Guardian|\bAda\b|ONE Health|O-Spot|Explore/)
    expect(h).not.toMatch(/unlock|revolutioni[sz]e|supercharge|game-changer|leverage|seamless|cutting-edge/i)
    expect(h).not.toMatch(/™|®/)
  })
})

describe('design tokens', () => {
  it('has the Fibonacci spacing and phi type scale', () => {
    const ext = tailwindConfig.theme?.extend as Record<string, Record<string, unknown>>
    for (const n of [8, 13, 21, 34, 55, 89]) expect(ext.spacing[`fib-${n}`]).toBe(`${n}px`)
    const sizes = ['phi-0', 'phi-1', 'phi-2', 'phi-3'].map((k) => (ext.fontSize[k] as [string])[0])
    expect(sizes).toEqual(['16px', '26px', '42px', '68px'])
  })
})

describe('/paths: only paths with enough openable lessons', () => {
  it('hides paths with fewer than 4 openable lessons while Explore is off', () => {
    const ids = visiblePaths(false).map((p) => p.id)
    expect(MIN_OPENABLE_STEPS).toBe(4)
    for (const p of LEARNING_PATHS) {
      const shown = ids.includes(p.id)
      expect(shown).toBe(reachableSteps(p, false).length >= 4)
    }
    expect(ids).not.toContain('prompt-master') // 1 of 5 openable
    expect(ids).not.toContain('ai-powered-life') // 0 of 5 openable
    expect(ids).toContain('ai-foundations') // 4 of 5
    expect(visiblePaths(true)).toHaveLength(LEARNING_PATHS.length)
  })

  it('the rendered page lists only those paths', async () => {
    delete process.env.EXPLORE_ENABLED
    delete process.env.TUTOR_ENABLED
    const h = renderToStaticMarkup(await PathsPage())
    expect(h).toContain('AI Foundations')
    expect(h).not.toContain('Prompt Master')
    expect(h).not.toContain('The AI-Powered Life')
  })
})

describe('PoweredByBadge', () => {
  it('has a black/cyan dark variant with the same words', () => {
    const h = renderToStaticMarkup(<PoweredByBadge variant="dark" />)
    expect(h).toContain('data-variant="dark"')
    expect(h).toContain('bg-black')
    expect(h).toContain('text-ea-cyan')
    expect(h).toMatch(/Powered by <span[^>]*>Extraterrestrial AI<\/span>/)
  })
})

describe('AI Foundations mirrors the Basics of AI series', () => {
  it('has five openable guide steps in BOAI episode order', async () => {
    const { LEARNING_PATHS } = await import('@/lib/paths')
    const p = LEARNING_PATHS.find((x) => x.id === 'ai-foundations')!
    expect(p.steps.map((s) => s.type)).toEqual(['guide', 'guide', 'guide', 'guide', 'guide'])
    expect(p.steps.map((s) => s.slug)).toEqual([
      'how-ai-actually-thinks-spoiler-it-doesnt',
      'ai-vs-machine-learning-vs-deep-learning-whats-the-difference',
      'llms-explained-the-worlds-fanciest-autocomplete',
      'what-are-ai-tokens-and-why-do-they-cost-money',
      'what-is-a-prompt-and-why-does-wording-matter',
    ])
  })
})
