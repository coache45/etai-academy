import type { Metadata } from 'next'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import { buttonVariants } from '@/components/ui/button'
import HeroOrbit from '@/components/landing/HeroOrbit'
import RevealOnScroll from '@/components/landing/RevealOnScroll'
import { BusinessArt, CouplesArt, EverydayArt, KidsArt } from '@/components/landing/LineArt'
import { isTutorEnabled } from '@/lib/tutor/flag'
import { LEARNING_PATHS, stepHref } from '@/lib/paths'
import { INTELLITRONICS_URL } from '@/lib/guides/shelves'
import type { PublicGuideCategory } from '@/types/guides'

// Ada's demo only ships when the tutor is on, and then only as a lazy chunk.
const AdaLandingDemo = dynamic(() => import('@/components/landing/AdaLandingDemo'))

/**
 * Academy home, v2 (2026-12-02). The etaiworld.ai look plus Ernest's rhythm:
 * Fibonacci spacing (8/13/21/34/55/89), a phi type scale (16/26/42/68), and a
 * 62/38 hero split. Calm flow, few things per screen:
 * hero → who it's for → start here → pick a topic → free to read → footer.
 * The audiences are the home and small-business side of ET AI (Ernest, 2026-12-26):
 * business builders, kids, couples and families, everyday users. Plant and trade
 * topics live at Intellitronics. Each card opens a real guide shelf.
 */

type Audience = {
  key: PublicGuideCategory
  title: string
  line: string
  note?: string
  cta: string
  Art: ComponentType
}

const AUDIENCES: Audience[] = [
  {
    key: 'business',
    title: 'Moms building a business',
    line: 'Turn an idea into a side business, with AI doing the busywork.',
    cta: 'Show me business lessons',
    Art: BusinessArt,
  },
  {
    key: 'ai_basics',
    title: 'Kids who love cool stuff',
    line: 'How AI “thinks”, explained with games, robots and simple examples.',
    note: 'Written for families. Great to read together.',
    cta: 'Show me AI basics',
    Art: KidsArt,
  },
  {
    key: 'relationships',
    title: 'Couples and families',
    line: 'Talk, plan and stay close, with AI lending a hand at home.',
    cta: 'Show me lessons for us',
    Art: CouplesArt,
  },
  {
    key: 'tools',
    title: 'Everyday AI users',
    line: 'Email, photos, passwords and plans. Get real help from the apps you use.',
    cta: 'Show me everyday tools',
    Art: EverydayArt,
  },
]

const TOPICS: Array<{ key: PublicGuideCategory; label: string; line: string }> = [
  { key: 'ai_basics', label: 'AI Basics', line: 'What AI is, how it “thinks”, and where it gets things wrong.' },
  { key: 'tools', label: 'Tools', line: 'The apps worth knowing, and how to get real work out of them.' },
  { key: 'business', label: 'Business', line: 'Test an idea, find customers and win back hours with AI.' },
  { key: 'relationships', label: 'Relationships', line: 'Talk, listen and connect better, with a little help.' },
  { key: 'health', label: 'Health', line: 'Sleep, stress and everyday habits, explained without the hype.' },
]

// Reveal stagger, in Fibonacci milliseconds.
const STAGGER = [0, 89, 144, 233]

const START_PATH = LEARNING_PATHS[0] // AI Foundations

const section = 'mx-auto max-w-6xl px-fib-21 sm:px-fib-34'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function AcademyHome() {
  const tutorEnabled = isTutorEnabled()
  const firstStep = START_PATH.steps.map((s) => stepHref(s)).find(Boolean) ?? '/guides'

  return (
    <main>
      <RevealOnScroll />

      {/* (a) Hero: 62% words, 38% moving picture */}
      <section className="relative overflow-hidden">
        <div
          className={`${section} grid items-center gap-fib-34 pb-fib-55 pt-fib-34 sm:pt-fib-55 lg:grid-cols-golden lg:gap-fib-55 lg:pb-fib-34 lg:pt-fib-89`}
        >
          <div>
            <h1 className="ea-display max-w-[11ch] text-phi-2 text-white sm:text-phi-3">
              AI, explained like you&apos;re five.
            </h1>
            <p className="mt-fib-21 max-w-[34ch] text-phi-half text-ea-body sm:mt-fib-34 sm:text-phi-1 sm:leading-[1.382]">
              For moms building a business, curious kids, couples, families, and anyone at any level who
              just wants to understand and learn AI.
            </p>
            <p className="mt-fib-13 text-base font-bold uppercase tracking-[0.2em] text-ea-gold">Bringing AI down to earth</p>
            <div className="mt-fib-34 flex flex-col gap-fib-13 sm:flex-row">
              <Link href="/guides" className={`${buttonVariants({ size: 'lg' })} ea-pulse`}>
                Start reading
              </Link>
              <a href="#who" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                Find your path
              </a>
            </div>
          </div>
          <div className="mx-auto w-[233px] py-fib-13 sm:w-[288px] lg:w-full lg:py-0">
            <HeroOrbit />
          </div>
        </div>
      </section>

      {/* Ada live demo, only while the tutor is switched on */}
      {tutorEnabled && <AdaLandingDemo />}

      {/* (b) Who it's for */}
      <section id="who" aria-labelledby="who-heading" className={`${section} scroll-mt-fib-89 pb-fib-55 pt-fib-34 sm:pb-fib-89 sm:pt-fib-55`}>
        <div data-reveal>
          <h2 id="who-heading" className="ea-heading text-phi-2 text-white">
            Which one sounds like you?
          </h2>
          <p className="mt-fib-13 max-w-[42ch] text-phi-half text-ea-body">
            Pick the one that fits. Each opens a shelf of short lessons written for you.
          </p>
        </div>
        <ul className="mt-fib-34 grid gap-fib-21 sm:mt-fib-55 md:grid-cols-2 lg:gap-fib-34">
          {AUDIENCES.map(({ key, title, line, note, cta, Art }, i) => (
            <li key={key} data-reveal style={{ transitionDelay: `${STAGGER[i % 2]}ms` }}>
              <Link
                href={`/guides?category=${key}`}
                data-audience={key}
                className="ea-card ea-lift flex h-full flex-col overflow-hidden"
              >
                <div className="ea-blueprint border-b border-white/[0.06] px-fib-34 py-fib-21 sm:px-fib-55 sm:py-fib-34">
                  <Art />
                </div>
                <div className="flex flex-1 flex-col p-fib-21 sm:p-fib-34">
                  <h3 className="ea-heading text-phi-1 text-white">{title}</h3>
                  <p className="mt-fib-8 text-phi-half text-ea-body">{line}</p>
                  {note && <p className="mt-fib-8 text-phi-0 text-ea-muted">{note}</p>}
                  <span className="mt-auto block pt-fib-21">
                    <span className="ea-card-cta">{cta}</span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* (c) Start here: the first path */}
      <section aria-labelledby="start-here" className={`${section} py-fib-55 sm:py-fib-89`}>
        <div className="grid gap-fib-34 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.618fr)] lg:gap-fib-89">
          <div data-reveal>
            <h2 id="start-here" className="ea-heading text-phi-2 text-white">
              Start here
            </h2>
            <p className="mt-fib-13 max-w-md text-phi-half text-ea-body">
              New to all this? <span className="text-white">{START_PATH.title}</span> is {START_PATH.steps.length}{' '}
              short lessons, in order, from “what is this?” to spotting AI mistakes yourself.
            </p>
            <Link href={firstStep} className={`${buttonVariants({ size: 'lg' })} mt-fib-34 w-full sm:w-auto`}>
              Start the first lesson
            </Link>
          </div>
          <ol data-reveal style={{ transitionDelay: '89ms' }} className="divide-y divide-white/10 border-y border-white/10">
            {START_PATH.steps.map((step, i) => {
              const href = stepHref(step)
              const body = (
                <>
                  <span className="flex h-fib-34 w-fib-34 shrink-0 items-center justify-center rounded-full border border-ea-cyan/50 text-phi-0 font-bold tabular-nums text-ea-cyan">
                    {i + 1}
                  </span>
                  <span className={`flex-1 text-phi-half font-semibold ${href ? 'text-white' : 'text-ea-muted'}`}>
                    {step.title}
                  </span>
                  {!href && <span className="shrink-0 text-sm text-ea-muted">Coming soon</span>}
                </>
              )
              const row = 'flex min-h-[68px] items-center gap-fib-13 py-fib-13 sm:gap-fib-21 sm:px-fib-8'
              return (
                <li key={step.slug}>
                  {href ? (
                    <Link href={href} className={`${row} transition-colors hover:bg-white/[0.04]`}>
                      {body}
                    </Link>
                  ) : (
                    <div className={row}>{body}</div>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* (d) Pick a topic */}
      <section aria-labelledby="topics" className={`${section} py-fib-55 sm:py-fib-89`}>
        <div data-reveal>
          <h2 id="topics" className="ea-heading text-phi-2 text-white">
            Pick a topic
          </h2>
          <p className="mt-fib-13 max-w-xl text-phi-half text-ea-body">
            Five places to begin. Each one opens its full shelf of lessons.
          </p>
        </div>
        <ul className="mt-fib-34 grid gap-fib-13 sm:mt-fib-55 sm:grid-cols-2 sm:gap-fib-21 lg:grid-cols-3">
          {TOPICS.map((t, i) => (
            <li key={t.key} data-reveal style={{ transitionDelay: `${STAGGER[i % 3]}ms` }}>
              <Link
                href={`/guides?category=${t.key}`}
                className="ea-card ea-lift flex h-full flex-col justify-between p-fib-21 sm:min-h-[178px] sm:p-fib-34"
              >
                <span className="ea-heading text-phi-1 text-white">{t.label}</span>
                <span className="mt-fib-8 text-phi-0 text-ea-body sm:mt-fib-21">{t.line}</span>
              </Link>
            </li>
          ))}
          <li data-reveal style={{ transitionDelay: `${STAGGER[TOPICS.length % 3]}ms` }}>
            <a
              href={INTELLITRONICS_URL}
              className="ea-card ea-lift flex h-full flex-col justify-between p-fib-21 sm:min-h-[178px] sm:p-fib-34"
            >
              <span className="ea-heading text-phi-1 text-ea-gold">Work with machines?</span>
              <span className="mt-fib-8 text-phi-0 text-ea-body sm:mt-fib-21">
                Plant, maintenance and quality lessons are at Intellitronics Academy, our school for work.
              </span>
            </a>
          </li>
        </ul>
      </section>

      {/* (e) Reassurance */}
      <section className={`${section} pb-fib-8 pt-fib-55 sm:pt-fib-89`}>
        <div data-reveal>
          <p className="ea-heading max-w-4xl text-phi-2 text-white">Free to read. No account needed.</p>
          <p className="mt-fib-13 max-w-xl text-phi-half text-ea-body">
            Sign in only when you want to save your progress and pick up where you left off.
          </p>
        </div>
      </section>
    </main>
  )
}
