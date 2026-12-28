import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { fetchGuideBySlug } from '@/lib/guides/queries'
import { DIFFICULTY_CONFIG } from '@/types/guides'
import type { GuideChapter } from '@/types/guides'
import { MarkComplete } from '@/components/MarkComplete'
import { buttonVariants } from '@/components/ui/button'
import { nextStepAfterGuide } from '@/lib/paths'
import { intellitronicsNext } from '@/lib/guides/shelves'
import { guideMetadata } from '@/lib/seo'

interface PageProps {
  params: Promise<{ slug: string }>
}

// Each lesson page is built on its first visit, then shared by everyone.
export const revalidate = 300
export const generateStaticParams = () => []

/**
 * One lesson, laid out as a readable article (2026-12-02): ~680px measure,
 * 18px+ body, chapters flow as sections instead of stacked cards, and big
 * Back / Next buttons at the end. Data query and MarkComplete unchanged.
 */
function Chapter({ chapter, index }: { chapter: GuideChapter; index: number }) {
  return (
    <section id={`chapter-${index + 1}`} className="scroll-mt-28">
      <h2 className="ea-heading text-3xl text-white sm:text-[2.125rem]">
        <span aria-hidden="true" className="mr-3">
          {chapter.emoji}
        </span>
        {chapter.title}
      </h2>

      <div className="mt-6 space-y-6 text-lg leading-[1.75] text-ea-body sm:text-[1.1875rem]">
        {chapter.content.split('\n\n').map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      {chapter.analogy && (
        <aside className="mt-10 rounded-3xl border border-ea-cyan/30 bg-ea-card p-7 shadow-glow-sm sm:p-8">
          <p className="text-base font-bold text-ea-cyan">Think of it like this</p>
          <p className="mt-3 text-lg leading-[1.7] text-white">{chapter.analogy}</p>
        </aside>
      )}

      {chapter.steps && chapter.steps.length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-bold text-white">Try it</h3>
          <ol className="mt-5 space-y-4">
            {chapter.steps.map((step, si) => (
              <li key={si} className="flex gap-5 rounded-2xl bg-ea-card p-6">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ea-cyan text-base font-bold text-black">
                  {si + 1}
                </span>
                <div>
                  <p className="text-lg font-bold text-white">{step.title}</p>
                  <p className="mt-1 text-base leading-relaxed text-ea-body">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return guideMetadata(await fetchGuideBySlug((await params).slug))
}

export default async function GuideViewerPage({ params }: PageProps) {
  const guide = await fetchGuideBySlug((await params).slug)

  if (!guide) {
    notFound()
  }

  const diffConfig = DIFFICULTY_CONFIG[guide.difficulty]
  const next = nextStepAfterGuide(guide.slug)
  const plant = intellitronicsNext(guide)

  return (
    <main className="mx-auto max-w-[680px] px-5 pb-8 pt-10 sm:pt-14">
      <Link
        href="/guides"
        className="-ml-3 inline-flex min-h-[48px] items-center gap-2 rounded-full px-3 text-base font-bold text-white/80 hover:text-white"
      >
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        All lessons
      </Link>

      <header className="mt-10">
        <span className="text-6xl" aria-hidden="true">
          {guide.emoji}
        </span>
        <h1 className="ea-display mt-6 text-[2.75rem] text-white sm:text-6xl">{guide.title}</h1>
        <p className="mt-6 text-xl leading-relaxed text-ea-body sm:text-2xl">{guide.tagline}</p>
        <p className="mt-6 text-base text-ea-muted">
          {diffConfig.label}, {guide.chapters.length} {guide.chapters.length === 1 ? 'chapter' : 'chapters'}
        </p>
      </header>

      {plant && (
        <aside className="mt-10 rounded-3xl border border-ea-gold/40 bg-ea-card p-7">
          <p className="text-lg text-ea-body">
            This is a quick introduction. Lessons for people who work with machines are at Intellitronics Academy.
          </p>
          <a
            href={plant.href}
            className="mt-2 inline-flex min-h-[48px] items-center text-lg font-bold text-white underline decoration-ea-gold decoration-2 underline-offset-4"
          >
            {plant.title ? `Go deeper: ${plant.title}` : 'See the Intellitronics lessons'}
          </a>
        </aside>
      )}

      {guide.chapters.length > 2 && (
        <nav aria-label="In this lesson" className="mt-12 border-y border-white/10 py-6">
          <p className="text-base font-bold text-white">In this lesson</p>
          <ol className="mt-3">
            {guide.chapters.map((ch, i) => (
              <li key={i}>
                <a
                  href={`#chapter-${i + 1}`}
                  className="flex min-h-[48px] items-center gap-4 text-lg text-ea-body hover:text-white"
                >
                  <span className="w-6 tabular-nums text-ea-cyan">{i + 1}</span>
                  {ch.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="mt-16 space-y-20">
        {guide.chapters.map((chapter, i) => (
          <Chapter key={i} chapter={chapter} index={i} />
        ))}
      </div>

      {/* Mark complete — records progress toward the Ladder */}
      <div className="mt-20 rounded-3xl bg-ea-card p-8 sm:p-10">
        <p className="ea-heading text-2xl text-white">Finished?</p>
        <p className="mt-2 text-lg text-ea-body">Mark it complete to save your progress.</p>
        <div className="mt-6">
          <MarkComplete itemType="guide" itemSlug={guide.slug} />
        </div>
      </div>

      {/* Back / Next */}
      <nav aria-label="Lesson navigation" className="mt-10 flex flex-col gap-4">
        {next ? (
          <Link
            href={next.href}
            className={`${buttonVariants({ size: 'lg' })} w-full whitespace-normal py-4 text-center leading-snug`}
          >
            Next: {next.step.title}
          </Link>
        ) : (
          <Link href="/paths" className={`${buttonVariants({ size: 'lg' })} w-full`}>
            Follow a learning path
          </Link>
        )}
        <Link href="/guides" className={`${buttonVariants({ variant: 'outline', size: 'lg' })} w-full`}>
          Back to the library
        </Link>
      </nav>
    </main>
  )
}
