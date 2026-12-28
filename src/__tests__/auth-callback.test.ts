import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const h = vi.hoisted(() => ({ exchange: vi.fn() }))
vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({ auth: { exchangeCodeForSession: h.exchange } }),
}))

import { GET } from '@/app/auth/callback/route'

const ORIGIN = 'https://academy.test'
const visit = async (query: string) =>
  (await GET(new NextRequest(`${ORIGIN}/auth/callback${query}`))).headers.get('location')

describe('/auth/callback', () => {
  beforeEach(() => h.exchange.mockResolvedValue({ data: { redirectType: null }, error: null }))

  it('sends a password reset link to the new password page', async () => {
    h.exchange.mockResolvedValue({ data: { redirectType: 'recovery' }, error: null })
    expect(await visit('?code=c')).toBe(`${ORIGIN}/reset-password`)
  })

  it('sends a normal sign-in to the library', async () => {
    expect(await visit('?code=c')).toBe(`${ORIGIN}/guides`)
  })

  it('never leaves the site', async () => {
    expect(await visit('?code=c&next=//evil.test')).toBe(`${ORIGIN}/guides`)
  })

  it('sends a failed link back to sign in', async () => {
    h.exchange.mockResolvedValue({ data: {}, error: new Error('expired') })
    expect(await visit('?code=c')).toBe(`${ORIGIN}/login?error=auth_failed`)
  })
})
