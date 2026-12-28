import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const DEFAULT_NEXT = '/guides'

// Only allow same-origin relative paths. Blocks open redirects such as
// ?next=//evil.com, ?next=/\evil.com and ?next=@evil.com.
function safeNext(next: string | null, origin: string): string {
  if (!next) return DEFAULT_NEXT
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return DEFAULT_NEXT
  }
  try {
    const target = new URL(next, origin)
    // "/..//evil.com" tidies up to "//evil.com", which a browser reads as another site.
    if (target.origin !== origin || target.pathname.startsWith('//')) return DEFAULT_NEXT
    return `${target.pathname}${target.search}${target.hash}`
  } catch {
    return DEFAULT_NEXT
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'), origin)

  if (code) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // Set by the library when the link came from "Forgot your password?". Missing from its types.
      if ((data as { redirectType?: string | null }).redirectType === 'recovery') {
        return NextResponse.redirect(new URL('/reset-password', origin))
      }
      return NextResponse.redirect(new URL(next, origin))
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}