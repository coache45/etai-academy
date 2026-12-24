/**
 * Admin gate for API routes that read or change content with the service-role
 * client. Server-only.
 *
 * Admins are listed by Supabase user id in ADMIN_USER_IDS (comma-separated).
 * Fails closed: if the variable is missing or empty, nobody is an admin.
 */
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export function parseAdminIds(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? '')
      .split(',')
      .map((id) => id.trim().toLowerCase())
      .filter(Boolean)
  )
}

/**
 * Returns null when the caller is an admin. Otherwise returns the response the
 * route must send back:
 *   const denied = await requireAdmin()
 *   if (denied) return denied
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  let userId: string | undefined
  try {
    // getUser() verifies the session with Supabase; getSession() would not.
    const { data, error } = await createClient().auth.getUser()
    if (!error) userId = data.user?.id
  } catch {
    userId = undefined
  }

  if (!userId) {
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  }

  const admins = parseAdminIds(process.env.ADMIN_USER_IDS)
  if (admins.size === 0) {
    console.warn('[require-admin] ADMIN_USER_IDS is not set; every admin request is refused.')
  }
  if (!admins.has(userId.toLowerCase())) {
    return NextResponse.json({ error: 'Admins only.' }, { status: 403 })
  }

  return null
}
