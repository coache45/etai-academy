import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-20 sm:px-8 sm:pt-28">
      <p className="text-lg font-bold text-ea-cyan">404</p>
      <h1 className="ea-display mt-4 max-w-3xl text-5xl text-white sm:text-7xl">This page doesn&apos;t exist.</h1>
      <p className="mt-6 max-w-xl text-xl text-ea-body">
        The link may be old, or the page may have moved. Every lesson is still in the library.
      </p>
      <div className="mt-12 flex flex-col gap-4 sm:flex-row">
        <Link href="/guides" className={buttonVariants({ size: 'lg' })}>
          Go to the library
        </Link>
        <Link href="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Back to home
        </Link>
      </div>
    </main>
  )
}
