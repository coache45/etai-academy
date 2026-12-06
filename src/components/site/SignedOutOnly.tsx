'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'

/**
 * Shows its children only to visitors who are NOT signed in (2026-12-06).
 * Used for "Create a free account" prompts, which sent signed-in people in a
 * circle (the middleware bounces them off /signup). Reads the local session
 * only, like AuthNavLink, so pages stay static. Hidden until checked, so a
 * signed-in person never sees the prompt flash.
 */
export default function SignedOutOnly({ children }: { children: ReactNode }) {
  const [signedOut, setSignedOut] = useState(false)

  useEffect(() => {
    let alive = true
    try {
      createClient()
        .auth.getSession()
        .then(({ data }) => {
          if (alive) setSignedOut(!data.session)
        })
        .catch(() => {
          if (alive) setSignedOut(true)
        })
    } catch {
      setSignedOut(true)
    }
    return () => {
      alive = false
    }
  }, [])

  return signedOut ? <>{children}</> : null
}