'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/**
 * Signs the visitor out of the Academy and sends them to the home page.
 * Added 2026-12-06: before this there was no way to sign out anywhere.
 */
export default function SignOutButton({ className }: { className?: string }) {
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    setBusy(true)
    try {
      await createClient().auth.signOut()
    } catch {
      // Even if the network call fails, leave the page so the visitor is not stuck.
    }
    window.location.assign('/')
  }

  return (
    <button type="button" onClick={handleClick} disabled={busy} className={className}>
      {busy ? 'Signing out...' : 'Sign out'}
    </button>
  )
}