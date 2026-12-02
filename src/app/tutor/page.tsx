import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TutorChat from '@/components/tutor/TutorChat'
import { getEntitlements } from '@/lib/entitlements'
import { isTutorEnabled } from '@/lib/tutor/flag'
import { buttonVariants } from '@/components/ui/button'

// Per-user page — always render at request time with the signed-in user's session.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Ada — your ELI-5 AI tutor · ET AI Academy',
  description: 'Ask Ada anything you want to understand, answered in plain English from the Academy’s own lessons.',
}

export default async function TutorPage() {
  // Kill-switch first: no auth round-trip, no chat UI while Ada is off.
  if (!isTutorEnabled()) return <TutorPaused />

  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: streakRow } = await supabase
    .from('user_streaks')
    .select('current_streak')
    .eq('user_id', user.id)
    .maybeSingle()
  const streak = streakRow?.current_streak ?? 0

  // Premium 3D theme (entitlement-gated; RLS own-row read).
  const { data: profRow } = await supabase
    .from('profiles')
    .select('subscription_tier, subscription_status, entitlements, is_founder')
    .eq('id', user.id)
    .maybeSingle()
  const ents = getEntitlements(profRow ?? null)
  const premium = ents.premiumTheme
  const voiceEnabled = ents.voiceTutor

  return (
    <div className={`flex flex-col${premium ? ' theme-aurora' : ''}`}>
      {(premium || streak > 0) && (
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 pt-6">
          {premium && (
            <span className="rounded-full border border-ea-gold/40 px-3 py-1.5 text-sm font-bold text-ea-gold">Aurora</span>
          )}
          {streak > 0 && (
            <span className="rounded-full border border-white/20 px-3 py-1.5 text-sm font-bold text-white">
              {streak}-day streak
            </span>
          )}
        </div>
      )}

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-white/10" style={{ minHeight: '70vh' }}>
          <TutorChat tutorEnabled voiceEnabled={voiceEnabled} />
        </div>
        <p className="mt-4 text-center text-sm text-ea-muted">
          Ada teaches — she doesn&apos;t give personal medical or financial advice. Conversations are saved to your
          account only. See{' '}
          <Link href="/trust" className="underline hover:text-white">
            Trust &amp; Privacy
          </Link>
          .
        </p>
      </main>
    </div>
  )
}

/** Shown at /tutor while TUTOR_ENABLED is off. Friendly, with a way forward. */
function TutorPaused() {
  return (
    <main className="flex flex-col items-center px-5 pt-24 text-center">
      <span className="text-4xl" aria-hidden="true">
        📖
      </span>
      <p className="ea-heading mt-6 text-3xl text-white">Ada is taking a break.</p>
      <p className="mt-3 text-lg text-ea-body">Every lesson in the library is still open.</p>
      <Link href="/guides" className={`${buttonVariants({ size: 'lg' })} mt-8`}>
        Go to the library
      </Link>
    </main>
  )
}
