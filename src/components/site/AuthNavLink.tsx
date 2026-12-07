'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import SignOutButton from '@/components/site/SignOutButton'

/**
 * "Sign in" for visitors; "My progress" plus "Sign out" once signed in.
 * Reads the local session (no extra network round-trip, no auth logic change).
 * 2026-12-06: added Sign out, and the header now listens for sign-in/sign-out
 * events and re-checks on every page change. Before, it checked once on first
 * load, so after signing in it kept showing "Sign in" until a full reload.
 */
const pill =
  'inline-flex min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-black'

export default function AuthNavLink() {
  const [signedIn, setSignedIn] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    let alive = true
    let unsubscribe: (() => void) | undefined
    try {
      const supabase = createClient()
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (alive) setSignedIn(Boolean(data.session))
        })
        .catch(() => {})
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (alive) setSignedIn(Boolean(session))
      })
      unsubscribe = () => data.subscription.unsubscribe()
    } catch {
      // Missing or placeholder env: stay on "Sign in".
    }
    return () => {
      alive = false
      unsubscribe?.()
    }
  }, [pathname])

  return signedIn ? (
    <div className="flex flex-wrap items-center gap-2">
      <Link href="/me" className={pill}>
        My progress
      </Link>
      <SignOutButton className="inline-flex min-h-[48px] items-center rounded-full px-4 text-base font-bold text-ea-body underline decoration-ea-cyan decoration-2 underline-offset-4 hover:text-white disabled:opacity-60" />
    </div>
  ) : (
    <Link href="/login" className={pill}>
      Sign in
    </Link>
  )
}