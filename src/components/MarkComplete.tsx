'use client'

import { useState } from 'react'

type State = 'idle' | 'loading' | 'done' | 'auth' | 'error'

export function MarkComplete({
  itemType,
  itemSlug,
}: {
  itemType: 'guide' | 'content'
  itemSlug: string
}) {
  const [state, setState] = useState<State>('idle')

  async function mark() {
    setState('loading')
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_type: itemType, item_slug: itemSlug }),
      })
      if (res.status === 401) return setState('auth')
      if (!res.ok) return setState('error')
      setState('done')
    } catch {
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <span
        role="status"
        className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-ea-cyan px-7 text-base font-bold text-ea-cyan"
      >
        ✓ Completed. Added to your progress
      </span>
    )
  }

  if (state === 'auth') {
    return (
      <a
        href="/login"
        className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-white px-7 text-base font-bold text-white transition-colors hover:bg-white hover:text-black"
      >
        Sign in to track your progress
      </a>
    )
  }

  return (
    <button
      onClick={mark}
      disabled={state === 'loading'}
      className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ea-cyan px-7 text-base font-bold text-black transition-colors hover:bg-[#66F6FF] disabled:opacity-60"
    >
      {state === 'loading' ? 'Saving…' : 'Mark as complete'}
      {state === 'error' && <span className="text-sm font-semibold">— didn’t save, try again</span>}
    </button>
  )
}
