import { readFileSync } from 'node:fs'
import path from 'node:path'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ADMIN_ID = '11111111-1111-4111-8111-111111111111'
const OTHER_ID = '22222222-2222-4222-8222-222222222222'
const GUIDE_ID = '33333333-3333-4333-8333-333333333333'

const { getUser, queries } = vi.hoisted(() => ({
  getUser: vi.fn(),
  queries: {
    fetchAllGuides: vi.fn(),
    insertGuide: vi.fn(),
    updateGuide: vi.fn(),
    deleteGuide: vi.fn(),
    generateSlug: vi.fn(() => 'a-guide'),
  },
}))

vi.mock('@/lib/supabase/server', () => ({ createClient: () => ({ auth: { getUser } }) }))
vi.mock('@/lib/guides/queries', () => queries)

import * as crud from '@/app/api/guides/crud/route'
import * as generate from '@/app/api/guides/generate/route'
import { parseAdminIds } from '@/lib/auth/require-admin'

const req = (method: string, body: unknown) =>
  new NextRequest('http://localhost/api/guides', { method, body: JSON.stringify(body) })

const calls: [string, () => Promise<Response>, number][] = [
  ['GET crud', () => crud.GET(), 200],
  ['POST crud', () => crud.POST(req('POST', { title: 'A guide' })), 201],
  ['PATCH crud', () => crud.PATCH(req('PATCH', { id: GUIDE_ID, title: 'New' })), 200],
  ['DELETE crud', () => crud.DELETE(req('DELETE', { id: GUIDE_ID })), 200],
  ['POST generate', () => generate.POST(req('POST', { topic: 'How AI learns' })), 201],
]

const signedInAs = (id: string) => getUser.mockResolvedValue({ data: { user: { id } }, error: null })
const fetchMock = vi.fn()

function expectNothingTouched() {
  expect(queries.fetchAllGuides).not.toHaveBeenCalled()
  expect(queries.insertGuide).not.toHaveBeenCalled()
  expect(queries.updateGuide).not.toHaveBeenCalled()
  expect(queries.deleteGuide).not.toHaveBeenCalled()
  expect(fetchMock).not.toHaveBeenCalled()
}

beforeEach(() => {
  vi.clearAllMocks()
  const guide = { id: GUIDE_ID, title: 'A guide', slug: 'a-guide', chapters: [], is_published: false }
  queries.fetchAllGuides.mockResolvedValue([guide])
  queries.insertGuide.mockResolvedValue(guide)
  queries.updateGuide.mockResolvedValue(guide)
  queries.deleteGuide.mockResolvedValue(true)
  fetchMock.mockImplementation(async () =>
    Response.json({ content: [{ text: JSON.stringify({ title: 'A guide', chapters: [] }) }] })
  )
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('ANTHROPIC_API_KEY', 'test')
  vi.stubEnv('ADMIN_USER_IDS', ADMIN_ID)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe.each(calls)('%s', (_name, call, okStatus) => {
  it('refuses a visitor who is not signed in', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: null })
    expect((await call()).status).toBe(401)
    expectNothingTouched()
  })

  it('refuses when the session cannot be verified', async () => {
    getUser.mockResolvedValue({ data: { user: { id: ADMIN_ID } }, error: new Error('bad token') })
    expect((await call()).status).toBe(401)
    getUser.mockRejectedValue(new Error('network'))
    expect((await call()).status).toBe(401)
    expectNothingTouched()
  })

  it('refuses a signed-in user who is not an admin', async () => {
    signedInAs(OTHER_ID)
    expect((await call()).status).toBe(403)
    expectNothingTouched()
  })

  it.each([undefined, '', ' , '])('refuses everyone when ADMIN_USER_IDS is %j', async (value) => {
    vi.stubEnv('ADMIN_USER_IDS', value)
    signedInAs(ADMIN_ID)
    expect((await call()).status).toBe(403)
    expectNothingTouched()
  })

  it('lets the admin through', async () => {
    signedInAs(ADMIN_ID)
    expect((await call()).status).toBe(okStatus)
  })
})

describe('admin list', () => {
  it('accepts several ids, extra spaces, a trailing newline and capitals', async () => {
    vi.stubEnv('ADMIN_USER_IDS', ` ${OTHER_ID.toUpperCase()} , ${ADMIN_ID}\r\n`)
    expect(parseAdminIds(process.env.ADMIN_USER_IDS)).toEqual(new Set([OTHER_ID, ADMIN_ID]))
    signedInAs(ADMIN_ID)
    expect((await crud.GET()).status).toBe(200)
  })
})

describe('env example files', () => {
  it.each(['.env.example', '.env.local.example'])('%s holds no real key', (file) => {
    const text = readFileSync(path.resolve(__dirname, '../..', file), 'utf8')
    expect(text).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}/)
    expect(text).not.toMatch(/sb_secret_[A-Za-z0-9]/)
  })
})
