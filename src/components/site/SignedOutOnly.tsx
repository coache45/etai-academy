'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

/**
 * Shows its children only to visitors who are NOT signed in (2026-12-06).
 * Used for "Create a free account" prompts, which sent signed-in people in a
 * circle (the middleware bounces them off /signup). Listens for sign-in and
 * sign-out events and re-checks on every page change. Hidden until checked,
 * so a signed-in person never sees the prompt flash.
 */
export default function SignedOutOnly({ children }: { children: ReactNode }) {
  const [signedOut, setSignedOut] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    let alive = true
    let unsubscribe: (() => void) | undefined
    try {
      const supabase = createClient()
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (alive) setSignedOut(!data.session)
        })
        .catch(() => {
          if (alive) setSignedOut(true)
        })
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (alive) setSignedOut(!session)
      })
      unsubscribe = () => data.subscription.unsubscribe()
    } catch {
      setSignedOut(true)
    }
    return () => {
      alive = false
      unsubscribe?.()
    }
  }, [pathname])

  return signedOut ? <>{children}</> : null
}