'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

/**
 * "Sign in" for visitors, "My progress" once signed in.
 * Reads the local session only (no network round-trip, no auth logic change),
 * so static pages stay static and the header never blocks on Supabase.
 */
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
    <Link
      href="/me"
      className="inline-flex min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-black"
    >
      My progress
    </Link>
  ) : (
    <Link
      href="/login"
      className="inline-flex min-h-[48px] items-center rounded-full border-2 border-white px-6 text-base font-bold text-white transition-colors hover:bg-white hover:text-black"
    >
      Sign in
    </Link>
  )
}
