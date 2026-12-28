import { NextResponse } from 'next/server'
import { canSeeKits, fetchOwnedSlugs, getKitsMode, labFileType } from '@/lib/kits'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/**
 * Plays a paid lab in the browser. A lab is a small website in the private
 * "kits" storage at <slug>/lab/. Its scripts hold every answer, so EVERY file
 * is checked here, not only the page.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file: name } = await params
  const isPage = name === 'index.html'
  // People who open the page get sent somewhere useful. Scripts just get a refusal.
  const refuse = (status: number, message: string, goTo: string) => {
    const res = isPage
      ? NextResponse.redirect(new URL(goTo, req.url), 303)
      : NextResponse.json({ error: message }, { status })
    res.headers.set('Cache-Control', 'private, no-store')
    return res
  }
  const notFound = () =>
    NextResponse.json(
      { error: 'Not found.' },
      { status: 404, headers: { 'Cache-Control': 'private, no-store' } }
    )

  const mode = getKitsMode()
  const type = labFileType(slug, name)
  if (mode === 'off' || !type) return notFound()

  const { data, error } = await createClient().auth.getUser()
  const user = error ? null : data.user
  if (!user) return refuse(401, 'Please sign in.', '/login')
  if (!canSeeKits(mode, user.id)) return notFound()

  try {
    const owned = await fetchOwnedSlugs(mode, user.id)
    if (!owned.has(slug)) return refuse(403, 'You have not bought this lab.', '/kits')

    const file = await createServiceClient()
      .storage.from('kits')
      .download(`${slug}/lab/${name}`)
    if (file.error) {
      console.error('[labs] file error:', file.error)
      return notFound()
    }

    return new NextResponse(await file.data.arrayBuffer(), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
      },
    })
  } catch (e) {
    console.error('[labs] open error:', e)
    return NextResponse.json(
      { error: 'We could not open your lab. Please try again.' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    )
  }
}
