import { NextResponse } from 'next/server'
import { canSeeKits, getKitsMode } from '@/lib/kits'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/** Tells the menu whether this person may see the kit shop. The shop page still checks for itself. */
export async function GET() {
  const mode = getKitsMode()
  let open = canSeeKits(mode, undefined)
  if (mode === 'test') {
    const { data, error } = await createClient().auth.getUser()
    open = !error && canSeeKits(mode, data.user?.id)
  }
  return NextResponse.json({ open }, { headers: { 'Cache-Control': 'private, no-store' } })
}
