import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { getKitsMode } from '@/lib/kits'

export const metadata = {
  title: 'Trust & Privacy — ET AI Academy',
  description: 'How the ET AI Academy handles your data, security, and what beta means.',
  alternates: { canonical: '/trust' },
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="ea-heading text-2xl text-white sm:text-3xl">{title}</h2>
      <div className="mt-4 text-lg leading-[1.75] text-ea-body">{children}</div>
    </section>
  )
}

export default function TrustPage() {
  // The paid-kit wording appears only once the shop is really open.
  const selling = getKitsMode() === 'live'

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
      <div className="max-w-[680px]">
      <h1 className="ea-display text-5xl text-white sm:text-6xl">Trust &amp; privacy</h1>
      <p className="mt-5 text-xl text-ea-body">Plain English, like everything else here.</p>

      <div className="mt-12 rounded-3xl border border-ea-cyan/30 bg-ea-card p-7 shadow-glow-sm">
        <p className="text-base font-bold text-ea-cyan">Beta</p>
        <p className="mt-2 text-lg leading-relaxed text-white">
          The Academy is in beta and its <strong>lessons are free</strong>.{' '}
          {selling && 'Shop downloads are sold separately, and you see the price before you pay. '}
          Things will keep improving. Thank you for being early.
        </p>
      </div>

      <Section title="What we store">
        When you create an account we keep your email, a display name you choose, and your learning progress: which
        lessons you have completed and the badges you have earned.{!selling && ' That is it.'}
      </Section>

      {selling && (
        <Section title="If you buy a download">
          We keep which download your account bought, the email you paid with, the date, the payment&apos;s reference
          number, and whether it was refunded. That is how your download buttons work. Our payment company, Stripe, takes the
          payment. We never see or keep your full card number.
        </Section>
      )}

      <Section title="How we count visits">
        We count which pages people visit, so we know what helps. The count includes the page, the site that sent you,
        your country, region and city, and the kind of device you use. It is not tied to your name, email or account.
        Our hosting company, Vercel, does the counting for us.
      </Section>

      <Section title="How it is protected">
        The site runs over HTTPS. Your progress and badges are guarded by database row-level security, which means{' '}
        <strong className="text-white">only you can read your own</strong>. No other account can see it. Password
        sign-ins are checked against known-leaked passwords, and you can also sign in with Google.
      </Section>

      <Section title="What we do not do">
        We do not sell your data, and we do not show ads. Your learning is yours.
      </Section>

      <Section title="Questions">
        Reach us at{' '}
        <a
          href="mailto:academy@etaiworld.ai"
          className="font-bold text-white underline decoration-ea-cyan decoration-2 underline-offset-4"
        >
          academy@etaiworld.ai
        </a>
        .
      </Section>

      <div className="mt-16">
        <Link href="/guides" className={buttonVariants({ size: 'lg' })}>
          Back to the library
        </Link>
      </div>
      </div>
    </main>
  )
}
