'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { buttonClasses } from '@/components/ui/Button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Route error:', error)
  }, [error])

  return (
    <main
      id="main"
      className="flex min-h-[75svh] flex-col items-start justify-center px-5 pt-28 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-page">
        <p className="text-small text-spidey">Unexpected error</p>
        <h1 className="mt-3 font-display text-title font-bold stretch-condensed text-bone">
          Something went wrong
        </h1>
        <p
          role="alert"
          className="mt-4 max-w-[46ch] font-body text-lead text-dim"
        >
          This page failed to render. You can try again or return to the main
          portfolio.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={reset}
            className={buttonClasses('primary')}
          >
            Try again
          </button>
          <Link href="/" className={buttonClasses('secondary')}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
