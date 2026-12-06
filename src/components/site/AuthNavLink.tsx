'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import SignOutButton from '@/components/site/SignOutButton'

/**
 * "Sign in" for visitors; "My progress" plus "Sign out" once signed in.
 * Reads the local session only (no network round-trip, no auth logic change),
 * so static pages stay static and the header never blocks on Supabase.
 * 2026-12-06: added Sign out (there was none anywhere on the site).
 */
const pill =
  'inline-flex min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-black'

export default function AuthNavLink() {
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    let alive = true
    try {
      const supabase = createClient()
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (alive) setSignedIn(Boolean(data.session))
        })
        .catch(() => {})
    } catch {
      // Missing or placeholder env: stay on "Sign in".
    }
    return () => {
      alive = false
    }
  }, [])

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