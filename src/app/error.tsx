'use client'

import { useEffect } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('App error:', error)
  }, [error])

  return (
    <main className="mx-auto max-w-6xl px-5 pb-8 pt-20 sm:px-8 sm:pt-28">
      <h1 className="ea-display max-w-3xl text-5xl text-white sm:text-6xl">This page didn&apos;t load.</h1>
      <p className="mt-6 max-w-xl text-xl text-ea-body">
        Something on our side broke while loading it. Your progress is safe. Try again, or head back to the library.
      </p>
      <div className="mt-12 flex flex-col gap-4 sm:flex-row">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <a href="/guides" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Go to the library
        </a>
      </div>
    </main>
  )
}
