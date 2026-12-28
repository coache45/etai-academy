import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ADMIN = '11111111-1111-4111-8111-111111111111'
const OTHER = '22222222-2222-4222-8222-222222222222'
const TEST_LINK = 'https://buy.stripe.com/test_abc'
const LIVE_LINK = 'https://buy.stripe.com/abc'

type Row = Record<string, unknown>
const h = vi.hoisted(() => ({
  getUser: vi.fn(),
  sign: vi.fn(),
  fetchFile: vi.fn(),
  db: {} as Record<string, Record<string, unknown>[]>,
}))

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
  usePathname: () => '/',
}))
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: {} }) }))
vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({ auth: { getUser: h.getUser } }),
  createServiceClient: () => ({
    from: (table: string) => {
      let rows = h.db[table]
      const q = {
        select: () => q,
        order: () => q,
        eq: (c: string, v: unknown) => ((rows = rows.filter((r) => r[c] === v)), q),
        is: (c: string, v: unknown) => ((rows = rows.filter((r) => r[c] === v)), q),
        then: (ok: (r: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(ok),
      }
      return q
    },
    storage: {
      from: (bucket: string) => ({
        createSignedUrl: (...a: unknown[]) => h.sign(bucket, ...a),
        download: (path: string) => h.fetchFile(bucket, path),
      }),
    },
  }),
}))

import { GET } from '@/app/api/kits/[slug]/[file]/route'
import { GET as openLab } from '@/app/api/labs/[slug]/[file]/route'
import { GET as getAccess } from '@/app/api/kits/access/route'
import KitsPage from '@/app/kits/page'
import KitTermsPage from '@/app/kits/terms/page'
import TrustPage from '@/app/trust/page'
import SiteHeader from '@/components/site/SiteHeader'
import { buyUrl } from '@/lib/kits'

const kit = (slug: string, extra: Row = {}): Row => ({
  slug,
  title: `Title ${slug}`,
  summary: 'S',
  price_cents: 1000,
  payment_link_url: TEST_LINK,
  files: [{ key: 'guide', label: 'Guide (PDF)', path: `${slug}/guide.pdf` }],
  cleared_for_sale: false,
  ...extra,
})
const purchase = (user_id: string, extra: Row = {}): Row => ({
  kit_slug: 'one',
  user_id,
  livemode: false,
  refunded_at: null,
  disputed_at: null,
  ...extra,
})
const as = (id: string | null) =>
  h.getUser.mockResolvedValue({ data: { user: id ? { id } : null }, error: null })
const page = async (searchParams = {}) => renderToStaticMarkup(await KitsPage({ searchParams: Promise.resolve(searchParams) }))
const download = (slug = 'one', file = 'guide') =>
  GET(new Request('http://localhost/x'), { params: Promise.resolve({ slug, file }) })

beforeEach(() => {
  vi.clearAllMocks()
  h.db = { kits: [kit('one')], kit_purchases: [] }
  h.sign.mockResolvedValue({ data: { signedUrl: 'https://files.example/signed' }, error: null })
  vi.stubEnv('ADMIN_USER_IDS', ADMIN)
  vi.stubEnv('KITS_MODE', 'test')
})
afterEach(() => vi.unstubAllEnvs())

describe('who can see the shop', () => {
  it.each([undefined, '', 'on', 'LIVE'])('is a 404 for an admin when KITS_MODE is %j', async (mode) => {
    vi.stubEnv('KITS_MODE', mode)
    as(ADMIN)
    h.db.kit_purchases = [purchase(ADMIN)]
    await expect(page()).rejects.toThrow('NEXT_NOT_FOUND')
    expect((await download()).status).toBe(404)
  })

  it.each([null, OTHER])('hides test mode from non-admin %j', async (id) => {
    as(id)
    await expect(page()).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('shows an admin the test shop with a test buy link carrying their id', async () => {
    as(ADMIN)
    const html = await page()
    expect(html).toContain('Test mode')
    expect(html).toContain(`${TEST_LINK}?client_reference_id=${ADMIN}`)
  })

  it('lists only cleared kits in live mode', async () => {
    vi.stubEnv('KITS_MODE', 'live')
    h.db.kits = [kit('one'), kit('two', { cleared_for_sale: true, payment_link_url: LIVE_LINK })]
    as(null)
    const html = await page()
    expect(html).not.toContain('Title one')
    expect(html).toContain('Title two')
    expect(html).toContain('Sign in to buy')
    expect(html).not.toContain('buy.stripe.com')
  })
})

describe('license and refunds', () => {
  const terms = async () => renderToStaticMarkup(await KitTermsPage())

  it.each([
    ['', ADMIN],
    ['test', OTHER],
    ['test', null],
  ])('is a 404 in mode "%s" for %j', async (mode, id) => {
    vi.stubEnv('KITS_MODE', mode)
    as(id)
    await expect(terms()).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('is no longer a draft, and the shop links to it', async () => {
    as(ADMIN)
    const words = await terms()
    expect(words).not.toContain('Draft')
    expect(words).toContain('within 30 days for a full refund')
    expect(await page()).toContain('href="/kits/terms"')
  })

  it('shows no Buy button in live mode while the kit has only a test link', async () => {
    vi.stubEnv('KITS_MODE', 'live')
    h.db.kits = [kit('two', { cleared_for_sale: true })]
    as(OTHER)
    const html = await page()
    expect(html).toContain('Not ready to buy yet')
    expect(html).not.toContain('buy.stripe.com')
  })
})

describe('menu link', () => {
  const access = async () => (await getAccess()).json()

  it.each([
    ['test', ADMIN, true],
    ['test', OTHER, false],
    ['test', null, false],
    ['live', null, true],
    ['', ADMIN, false],
  ])('mode %j, user %j: open is %j', async (mode, id, open) => {
    vi.stubEnv('KITS_MODE', mode)
    as(id)
    expect(await access()).toEqual({ open })
  })

  it('is in the page itself only when the shop is live', () => {
    expect(renderToStaticMarkup(<SiteHeader />)).not.toContain('/kits')
    vi.stubEnv('KITS_MODE', 'live')
    expect(renderToStaticMarkup(<SiteHeader />)).toContain('href="/kits"')
  })
})

describe('trust page', () => {
  it.each(['', 'test'])('says nothing about buying kits when KITS_MODE is "%s"', (mode) => {
    vi.stubEnv('KITS_MODE', mode)
    const html = renderToStaticMarkup(<TrustPage />)
    expect(html).toContain('That is it.')
    expect(html).not.toMatch(/\bkit|shop|if you buy/i)
  })

  it('says what a purchase stores once the shop is live', () => {
    vi.stubEnv('KITS_MODE', 'live')
    const html = renderToStaticMarkup(<TrustPage />)
    expect(html).toContain('If you buy a download')
    expect(html).not.toContain('That is it.')
  })
})

describe('buy links', () => {
  it('never shows a live link in test mode or a test link in live mode', () => {
    expect(buyUrl('test', LIVE_LINK, ADMIN)).toBeNull()
    expect(buyUrl('live', TEST_LINK, ADMIN)).toBeNull()
    expect(buyUrl('off', TEST_LINK, ADMIN)).toBeNull()
    expect(buyUrl('live', LIVE_LINK, ADMIN)).toBe(`${LIVE_LINK}?client_reference_id=${ADMIN}`)
  })
  it.each([null, 'https://evil.example/test_1', 'javascript:alert(1)'])('refuses %j', (link) => {
    expect(buyUrl('test', link, ADMIN)).toBeNull()
    expect(buyUrl('live', link, ADMIN)).toBeNull()
  })
})

describe('downloads', () => {
  it('needs a sign-in', async () => {
    as(null)
    expect((await download()).status).toBe(401)
    expect(h.sign).not.toHaveBeenCalled()
  })

  it.each([
    ['nothing bought', []],
    ['someone else bought it', [purchase(OTHER)]],
    ['a different kit was bought', [purchase(ADMIN, { kit_slug: 'two' })]],
    ['the purchase was refunded', [purchase(ADMIN, { refunded_at: '2026-12-24' })]],
  ])('is refused when %s', async (_why, rows) => {
    as(ADMIN)
    h.db.kit_purchases = rows
    expect((await download()).status).toBe(403)
    expect(h.sign).not.toHaveBeenCalled()
  })

  it('does not honour a test purchase in live mode', async () => {
    vi.stubEnv('KITS_MODE', 'live')
    as(ADMIN)
    h.db.kit_purchases = [purchase(ADMIN)]
    expect((await download()).status).toBe(403)
  })

  it('sends the buyer to a one-minute link, uncached', async () => {
    as(ADMIN)
    h.db.kit_purchases = [purchase(ADMIN)]
    expect(await page()).toContain('/api/kits/one/guide')
    const res = await download()
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('https://files.example/signed')
    expect(res.headers.get('cache-control')).toContain('no-store')
    expect(h.sign).toHaveBeenCalledWith('kits', 'one/guide.pdf', 60, { download: 'one-guide.pdf' })
  })

  it('404s for a file the kit does not have', async () => {
    as(ADMIN)
    h.db.kit_purchases = [purchase(ADMIN)]
    expect((await download('one', '../two/guide')).status).toBe(404)
  })
})

describe('playing a paid lab', () => {
  const open = (file = 'index.html', slug = 'one') =>
    openLab(new Request('http://localhost/x'), { params: Promise.resolve({ slug, file }) })

  beforeEach(() => {
    vi.stubEnv('KITS_MODE', 'live')
    h.fetchFile.mockResolvedValue({ data: new Blob(['LAB CODE']), error: null })
  })

  it('gives a buyer the page and its scripts, never cached', async () => {
    as(OTHER)
    h.db.kit_purchases = [purchase(OTHER, { livemode: true })]
    for (const [file, type] of [
      ['index.html', 'text/html'],
      ['game.js', 'text/javascript'],
    ]) {
      const res = await open(file)
      expect(res.status).toBe(200)
      expect(res.headers.get('content-type')).toContain(type)
      expect(res.headers.get('cache-control')).toBe('private, no-store')
      expect(await res.text()).toBe('LAB CODE')
      expect(h.fetchFile).toHaveBeenLastCalledWith('kits', `one/lab/${file}`)
    }
  })

  it.each([
    ['signed out', null, [], 401, '/login'],
    ['no purchase', OTHER, [], 403, '/kits'],
    ["someone else's purchase", OTHER, [purchase(ADMIN, { livemode: true })], 403, '/kits'],
    ['a refund', OTHER, [purchase(OTHER, { livemode: true, refunded_at: '2026-12-27' })], 403, '/kits'],
    ['a test purchase', OTHER, [purchase(OTHER)], 403, '/kits'],
    ['another lab', OTHER, [purchase(OTHER, { livemode: true, kit_slug: 'two' })], 403, '/kits'],
  ])('keeps the lab shut for %s', async (_why, id, purchases, status, goTo) => {
    as(id)
    h.db.kit_purchases = purchases
    expect((await open('game.js')).status).toBe(status)
    const res = await open()
    expect(res.status).toBe(303)
    expect(new URL(res.headers.get('location')!).pathname).toBe(goTo)
    expect(h.fetchFile).not.toHaveBeenCalled()
  })

  it.each(['../guide.pdf', '..', 'guide.pdf', 'a/b.js', 'x.html.exe', 'index.HTML'])(
    'refuses the file name %j even for a buyer',
    async (file) => {
      as(OTHER)
      h.db.kit_purchases = [purchase(OTHER, { livemode: true })]
      expect((await open(file)).status).toBe(404)
      expect(h.fetchFile).not.toHaveBeenCalled()
    }
  )

  it('is a 404 when the shop is off, and for a non-admin in test mode', async () => {
    as(OTHER)
    h.db.kit_purchases = [purchase(OTHER)]
    vi.stubEnv('KITS_MODE', '')
    expect((await open()).status).toBe(404)
    vi.stubEnv('KITS_MODE', 'test')
    expect((await open()).status).toBe(404)
    expect(h.fetchFile).not.toHaveBeenCalled()
  })

  it('links the shelf button to the lab, not to a download', async () => {
    as(OTHER)
    h.db.kits = [
      kit('one', { files: [{ key: 'lab', label: 'Open the lab', path: 'one/lab/index.html' }] }),
    ]
    h.db.kit_purchases = [purchase(OTHER, { livemode: true })]
    expect(await page()).toContain('href="/api/labs/one/index.html"')
  })
})
