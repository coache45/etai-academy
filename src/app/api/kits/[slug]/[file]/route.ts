import { NextResponse } from 'next/server'
import { canSeeKits, fetchKits, fetchOwnedSlugs, getKitsMode } from '@/lib/kits'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const LINK_SECONDS = 60

/** Sends a buyer to a one-minute signed link for a file in a kit they paid for. */
export async function GET(_req: Request, { params }: { params: { slug: string; file: string } }) {
  const mode = getKitsMode()
  if (mode === 'off') return NextResponse.json({ error: 'Not found.' }, { status: 404 })

  const { data, error } = await createClient().auth.getUser()
  const user = error ? null : data.user
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  if (!canSeeKits(mode, user.id)) return NextResponse.json({ error: 'Not found.' }, { status: 404 })

  try {
    const owned = await fetchOwnedSlugs(mode, user.id)
    if (!owned.has(params.slug)) {
      return NextResponse.json({ error: 'You have not bought this download.' }, { status: 403 })
    }

    const kit = (await fetchKits()).find((k) => k.slug === params.slug)
    const file = kit?.files.find((f) => f.key === params.file)
    if (!file) return NextResponse.json({ error: 'Not found.' }, { status: 404 })

    const name = `${params.slug}-${file.path.split('/').pop()}`
    const signed = await createServiceClient()
      .storage.from('kits')
      .createSignedUrl(file.path, LINK_SECONDS, { download: name })
    if (signed.error) throw signed.error

    const res = NextResponse.redirect(signed.data.signedUrl)
    res.headers.set('Cache-Control', 'private, no-store')
    return res
  } catch (e) {
    console.error('[kits] download error:', e)
    return NextResponse.json({ error: 'We could not get your file. Please try again.' }, { status: 500 })
  }
}
