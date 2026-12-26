import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getEntitlements } from '@/lib/entitlements'
import { reachableSteps, stepHref, visiblePaths } from '@/lib/paths'
import { buttonVariants } from '@/components/ui/button'
import { isTutorEnabled } from '@/lib/tutor/flag'

// Public page; progress overlay + Pro gate appear for signed-in users.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Learning Paths · ET AI Academy',
  description: 'Curated journeys through the Academy — from AI Foundations to building your business, one plain-English lesson at a time.',
  alternates: { canonical: '/paths' },
}

export default async function PathsPage() {
  const tutorEnabled = isTutorEnabled()
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let completed = new Set<string>()
  let personalized = false
  if (user) {
    const { data: rows } = await supabase
      .from('progress')
      .select('item_type, item_slug, status')
      .eq('user_id', user.id)
    completed = new Set(
      (rows ?? []).filter((r) => r.status === 'completed').map((r) => `${r.item_type}:${r.item_slug}`)
    )
    const { data: prof } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_status, entitlements, is_founder')
      .eq('id', user.id)
      .maybeSingle()
    personalized = getEntitlements(prof ?? null).learningPaths
  }

  const paths = visiblePaths()

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
      <h1 className="ea-display text-5xl text-white sm:text-7xl">Learning paths</h1>
      <p className="mt-5 max-w-xl text-xl leading-relaxed text-ea-body">
        A few lessons in a sensible order. Pick one and follow it to the end.
      </p>
      {!user && (
        <p className="mt-4 text-lg text-ea-muted">
          <Link href="/login" className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4">
            Sign in
          </Link>{' '}
          to keep track of where you are.
        </p>
      )}

      <div className="mt-16 max-w-4xl space-y-10">
        {paths.map((path) => {
          const reachable = reachableSteps(path)
          const done = path.steps.filter((s) => completed.has(`${s.type}:${s.slug}`)).length
          const nextStep = reachable.find((s) => !completed.has(`${s.type}:${s.slug}`))
          const nextHref = nextStep ? stepHref(nextStep) : null
          const pct = Math.round((done / path.steps.length) * 100)
          const started = Boolean(user) && done > 0
          return (
            <section key={path.id} aria-labelledby={`path-${path.id}`} className="ea-card p-7 sm:p-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 id={`path-${path.id}`} className="ea-heading text-3xl text-white sm:text-4xl">
                    <span aria-hidden="true" className="mr-3">
                      {path.emoji}
                    </span>
                    {path.title}
                  </h2>
                  <p className="mt-3 max-w-lg text-lg leading-relaxed text-ea-body">{path.blurb}</p>
                  {user && (
                    <p className="mt-3 text-base font-semibold text-ea-cyan">
                      {pct === 100 ? 'Complete' : `${done} of ${path.steps.length} done`}
                    </p>
                  )}
                </div>
                {nextHref && (
                  <Link href={nextHref} className={`${buttonVariants({ size: 'lg' })} shrink-0`}>
                    {started ? 'Next up' : 'Start'}
                  </Link>
                )}
              </div>

              {user && (
                <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <div className="h-full rounded-full bg-ea-cyan" style={{ width: `${pct}%` }} />
                </div>
              )}

              <ol className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {path.steps.map((step, i) => {
                  const href = stepHref(step)
                  const isDone = completed.has(`${step.type}:${step.slug}`)
                  const isNext = Boolean(user) && step === nextStep
                  const row = (
                    <>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-bold ${
                          isDone || isNext ? 'bg-ea-cyan text-black' : 'border border-white/25 text-white'
                        }`}
                      >
                        {isDone ? '✓' : i + 1}
                      </span>
                      <span
                        className={`flex-1 text-lg font-semibold ${
                          !href ? 'text-ea-muted' : isDone ? 'text-ea-muted line-through decoration-1' : 'text-white'
                        }`}
                      >
                        {step.title}
                      </span>
                      {!href && <span className="shrink-0 text-sm text-ea-muted">Coming soon</span>}
                      {href && isNext && <span className="shrink-0 text-base font-bold text-ea-cyan">Next up</span>}
                    </>
                  )
                  return (
                    <li key={step.slug}>
                      {href ? (
                        <Link
                          href={href}
                          aria-current={isNext ? 'step' : undefined}
                          className="flex min-h-[64px] items-center gap-4 py-3 transition-colors hover:bg-white/[0.04] sm:px-3"
                        >
                          {row}
                        </Link>
                      ) : (
                        <div className="flex min-h-[64px] items-center gap-4 py-3 sm:px-3">{row}</div>
                      )}
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>

      {/* Personalized path — Pro perk (built by Ada, so hidden while the tutor is off) */}
      {tutorEnabled && (
        <div className="mt-16 max-w-4xl ea-card p-8 sm:p-10">
          <p className="ea-heading text-2xl text-white">Want a path built just for you?</p>
          <p className="mt-2 text-lg text-ea-body">
            Ada can look at what you&apos;ve finished and what you&apos;re curious about, then chart your next
            five lessons.
          </p>
          {personalized ? (
            <Link href="/tutor" className={`${buttonVariants({ size: 'lg' })} mt-6`}>
              Ask Ada to build my path
            </Link>
          ) : (
            <p className="mt-6 text-base font-semibold text-ea-muted">A Pro perk, unlocking with the Pro launch.</p>
          )}
        </div>
      )}
    </main>
  )
}
