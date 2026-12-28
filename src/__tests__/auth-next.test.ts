import { NextRequest } from 'next/server'
import { expect, it, vi } from 'vitest'

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({ auth: { exchangeCodeForSession: async () => ({ data: {}, error: null }) } }),
}))
import { GET } from '@/app/auth/callback/route'

const landing = async (next: string) => {
  const url = `https://academy.test/auth/callback?code=x&next=${encodeURIComponent(next)}`
  return (await GET(new NextRequest(url))).headers.get('location')
}

it('sends people back to the page they came from', async () => {
  expect(await landing('/kits?from=mail#top')).toBe('https://academy.test/kits?from=mail#top')
})

it('never sends a signed-in person to another site', async () => {
  const tricks = ['//evil.com', '/\\evil.com', '/..//evil.com', '/.//evil.com', '/a/..//evil.com', '/\t/evil.com', '/..\\\\evil.com', '@evil.com', 'https://evil.com']
  for (const next of tricks) expect(new URL((await landing(next))!).origin, next).toBe('https://academy.test')
})
