import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getEntitlements } from '@/lib/entitlements'
import CertShareButton from '@/components/me/CertShareButton'
import { buttonVariants } from '@/components/ui/button'
import SignOutButton from '@/components/site/SignOutButton'

// Per-user page — always render at request time with the signed-in user's session.
export const dynamic = 'force-dynamic'

type Rung = { min: number; name: string; emoji: string }
const LADDER: Rung[] = [
  { min: 0, name: 'Explorer', emoji: '🔭' },
  { min: 1, name: 'Learner', emoji: '📖' },
  { min: 3, name: 'Builder', emoji: '🔨' },
  { min: 6, name: 'Pathfinder', emoji: '🧭' },
  { min: 10, name: 'Navigator', emoji: '🚀' },
]

function ladderFor(completed: number) {
  let current = LADDER[0]
  let next: Rung | null = null
  for (let i = 0; i < LADDER.length; i++) {
    if (completed >= LADDER[i].min) {
      current = LADDER[i]
      next = LADDER[i + 1] ?? null
    }
  }
  const span = next ? next.min - current.min : 0
  const into = completed - current.min
  const pct = next && span > 0 ? Math.min(100, Math.round((into / span) * 100)) : 100
  return { current, next, pct }
}

export default async function MePage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, subscription_tier, subscription_status, entitlements, is_founder')
    .eq('id', user.id)
    .single()

  // RLS restricts these to the signed-in user's own rows.
  const { data: progressRows } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
  const { data: credRows } = await supabase
    .from('credentials')
    .select('*')
    .eq('user_id', user.id)
    .order('awarded_at', { ascending: true })
  const { data: streakRow } = await supabase
    .from('user_streaks')
    .select('current_streak, best_streak')
    .eq('user_id', user.id)
    .maybeSingle()

  const rows = progressRows ?? []
  const badges = credRows ?? []
  const completed = rows.filter((r) => r.status === 'completed')
  const { current, next, pct } = ladderFor(completed.length)
  const name = profile?.display_name || 'learner'
  const ents = getEntitlements(profile ?? null)
  // Payments stay dark until the owner wires Stripe: these envs are unset in all
  // environments today, so neither the upgrade card nor the manage link renders.
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK
  const portalUrl = process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
      <div className="max-w-4xl">
      <p className="text-lg text-ea-body">Welcome back,</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="ea-display text-5xl text-white sm:text-6xl">{name}</h1>
        {ents.tier === 'pro' && (
          <span className="rounded-full border border-ea-cyan/50 px-4 py-1.5 text-sm font-bold text-ea-cyan">Pro</span>
        )}
        {ents.founder && (
          <span className="rounded-full border border-ea-gold/60 px-4 py-1.5 text-sm font-bold text-ea-gold">Founder</span>
        )}
      </div>

      <SignOutButton className={buttonVariants({ variant: 'outline', size: 'sm' }) + ' mt-6'} />

      {/* Ladder card */}
      <section className="mt-12 ea-card p-7 sm:p-10" aria-labelledby="ladder">
        <div className="flex items-center gap-5">
          <span className="text-5xl" aria-hidden="true">
            {current.emoji}
          </span>
          <div className="flex-1">
            <p id="ladder" className="text-base text-ea-body">
              Your rung on the Ladder
            </p>
            <p className="ea-heading mt-1 text-3xl text-white">{current.name}</p>
            <p className="mt-1 text-base text-ea-muted">
              {completed.length} {completed.length === 1 ? 'lesson' : 'lessons'} completed
              {(streakRow?.current_streak ?? 0) > 0 &&
                `, ${streakRow!.current_streak}-day streak${
                  streakRow!.best_streak > streakRow!.current_streak ? ` (best ${streakRow!.best_streak})` : ''
                }`}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between text-base text-ea-body">
            <span>{current.name}</span>
            <span>{next ? next.name : 'Top of the Ladder'}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-ea-cyan" style={{ width: `${pct}%` }} />
          </div>
          {next && (
            <p className="mt-3 text-base text-ea-muted">
              {Math.max(0, next.min - completed.length)} more to reach {next.name}
            </p>
          )}
        </div>
        <Link href="/guides" className={`${buttonVariants({ size: 'lg' })} mt-8`}>
          Keep reading
        </Link>
      </section>

      {/* Badges */}
      <h2 className="ea-heading mt-16 text-3xl text-white">Badges</h2>
      {badges.length === 0 ? (
        <p className="mt-4 text-lg text-ea-body">Complete your first lesson to earn a badge.</p>
      ) : (
        <div className="mt-6 flex flex-wrap gap-3">
          {badges.map((b) => (
            <div
              key={b.id}
              className="flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 bg-ea-card px-5 py-2"
            >
              <span className="text-xl" aria-hidden="true">
                {b.emoji}
              </span>
              <span className="text-base font-bold text-white">{b.label}</span>
              {ents.certificates && <CertShareButton credentialId={b.id} />}
            </div>
          ))}
        </div>
      )}

      {/* Completed list */}
      <h2 className="ea-heading mt-16 text-3xl text-white">Completed</h2>
      {completed.length === 0 ? (
        <p className="mt-4 text-lg text-ea-body">
          Nothing completed yet.{' '}
          <Link href="/guides" className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4">
            Pick a lesson
          </Link>{' '}
          to start climbing.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
          {completed.map((r) => (
            <li key={r.id} className="flex min-h-[56px] items-center justify-between gap-4 py-3">
              <span className="text-lg text-white">{r.item_slug}</span>
              <span className="shrink-0 text-sm text-ea-muted">{r.item_type === 'guide' ? 'Lesson' : 'Activity'}</span>
            </li>
          ))}
        </ul>
      )}

      {(paymentLink || (profile?.subscription_tier === 'pro' && portalUrl)) && (
        <div className="mt-16">
          {profile?.subscription_tier !== 'pro' && paymentLink && (
            <div className="ea-card p-8">
              <p className="ea-heading text-2xl text-white">Go Pro: $9/mo or $79/yr</p>
              <p className="mt-2 text-lg text-ea-body">
                A much higher tutor cap, the premium 3D theme, and early access. The first 1,000 members lock the
                Founder price for life.
              </p>
              <a href={`${paymentLink}?client_reference_id=${user.id}`} className={`${buttonVariants({ size: 'lg' })} mt-6`}>
                Upgrade to Pro
              </a>
            </div>
          )}
          {profile?.subscription_tier === 'pro' && portalUrl && (
            <a href={portalUrl} className={buttonVariants({ variant: 'outline' })}>
              Manage your subscription
            </a>
          )}
        </div>
      )}
      </div>
    </main>
  )
}
