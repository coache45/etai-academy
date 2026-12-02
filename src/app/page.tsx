import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import AdaLandingDemo from '@/components/landing/AdaLandingDemo'
import { isTutorEnabled } from '@/lib/tutor/flag'
import { LEARNING_PATHS, stepHref } from '@/lib/paths'
import type { PublicGuideCategory } from '@/types/guides'

/**
 * Academy home (2026-12-02 rebuild, the etaiworld.ai look).
 * Calm flow, five beats: hero → pick a topic → start here → why → footer.
 * Ernest: "a first-time visitor would be overwhelmed" — so one primary action
 * per section and nothing secondary. Removed: ecosystem cards, O-Spot thread,
 * community CTA, holographic badges, the 3D hero. Ada demo stays flag-gated.
 */

const TOPICS: Array<{ key: PublicGuideCategory; label: string; line: string }> = [
  { key: 'ai_basics', label: 'AI Basics', line: 'What AI is, how it “thinks”, and where it gets things wrong.' },
  { key: 'tools', label: 'Tools', line: 'The apps worth knowing, and how to get real work out of them.' },
  { key: 'business', label: 'Business', line: 'Test an idea, find customers and win back hours with AI.' },
  { key: 'relationships', label: 'Relationships', line: 'Talk, listen and connect better, with a little help.' },
  { key: 'manufacturing', label: 'Manufacturing', line: 'AI on the plant floor, from maintenance to quality.' },
  { key: 'health', label: 'Health', line: 'Sleep, stress and everyday habits, explained without the hype.' },
]

const START_PATH = LEARNING_PATHS[0] // AI Foundations

export default function AcademyHome() {
  const tutorEnabled = isTutorEnabled()
  const firstStep = START_PATH.steps.map((s) => stepHref(s)).find(Boolean) ?? '/guides'

  return (
    <main>
      {/* (a) Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(0,240,255,0.16)_0%,rgba(0,240,255,0)_65%)]"
        />
        <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28">
          <h1 className="ea-display max-w-5xl text-[3.25rem] text-white sm:text-7xl lg:text-[7.5rem]">
            AI, explained like you&apos;re five.
          </h1>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ea-body sm:text-2xl">
            Short, plain-English lessons on how AI works and how to use it at home, at work and on the
            plant floor.
          </p>
          <div className="mt-12 flex flex-col gap-4 sm:flex-row">
            <Link href="/guides" className={buttonVariants({ size: 'lg' })}>
              Start reading
            </Link>
            <Link href="/paths" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              Follow a path
            </Link>
          </div>
        </div>
      </section>

      {/* Ada live demo — only while the tutor is switched on */}
      {tutorEnabled && <AdaLandingDemo />}

      {/* (b) Pick a topic */}
      <section aria-labelledby="topics" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <h2 id="topics" className="ea-heading text-4xl text-white sm:text-5xl">
          Pick a topic
        </h2>
        <p className="mt-4 max-w-xl text-lg text-ea-body">Six places to begin. Each one opens its full shelf of lessons.</p>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {TOPICS.map((t) => (
            <li key={t.key}>
              <Link
                href={`/guides?category=${t.key}`}
                className="ea-card flex h-full flex-col justify-between p-7 sm:min-h-[184px] sm:p-8"
              >
                <span className="ea-heading text-[1.75rem] text-white">{t.label}</span>
                <span className="mt-3 text-base leading-relaxed text-ea-body sm:mt-6">{t.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* (c) Start here: the first path */}
      <section aria-labelledby="start-here" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          <div>
            <h2 id="start-here" className="ea-heading text-4xl text-white sm:text-5xl">
              Start here
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ea-body">
              New to all this? <span className="text-white">{START_PATH.title}</span> is{' '}
              {START_PATH.steps.length} short lessons, in order, from “what is this?” to spotting AI mistakes yourself.
            </p>
            <Link href={firstStep} className={`${buttonVariants({ size: 'lg' })} mt-10 w-full sm:w-auto`}>
              Start the first lesson
            </Link>
          </div>
          <ol className="divide-y divide-white/10 border-y border-white/10">
            {START_PATH.steps.map((step, i) => {
              const href = stepHref(step)
              const body = (
                <>
                  <span className="w-8 shrink-0 text-lg font-bold tabular-nums text-ea-cyan">{i + 1}</span>
                  <span className={`flex-1 text-lg font-semibold ${href ? 'text-white' : 'text-ea-muted'}`}>
                    {step.title}
                  </span>
                  {!href && <span className="shrink-0 text-sm text-ea-muted">Coming soon</span>}
                </>
              )
              return (
                <li key={step.slug}>
                  {href ? (
                    <Link
                      href={href}
                      className="flex min-h-[64px] items-center gap-4 py-4 transition-colors hover:bg-white/[0.04] sm:px-2"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className="flex min-h-[64px] items-center gap-4 py-4 sm:px-2">{body}</div>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* (d) Why */}
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-20 sm:px-8 sm:pt-28">
        <p className="ea-heading max-w-4xl text-3xl text-white sm:text-[2.75rem]">Free to read. No account needed.</p>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-ea-body">
          Sign in only when you want to save your progress and pick up where you left off.
        </p>
      </section>
    </main>
  )
}
