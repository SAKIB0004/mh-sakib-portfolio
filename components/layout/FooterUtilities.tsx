'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useTerminal } from '@/components/terminal/TerminalProvider'

/** Quiet inline copy-email button with accessible status feedback. */
export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable — mailto link still works.
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? 'Email copied' : 'Copy email address'}
      className="inline-flex min-h-[44px] items-center gap-1.5 text-small text-dim underline decoration-line underline-offset-[0.28em] transition-colors duration-200 hover:text-signal hover:decoration-signal"
    >
      {copied ? (
        <>
          <Check size={14} aria-hidden className="text-signal" />
          <span className="text-bone">Copied</span>
        </>
      ) : (
        <>
          <Copy size={14} aria-hidden />
          <span>Copy</span>
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </button>
  )
}

/** Client-only live Dhaka time (prevents SSR/hydration mismatch). */
export function DhakaClock({ location }: { location: string }) {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date())

    setTime(format())
    const id = setInterval(() => setTime(format()), 30000)
    return () => clearInterval(id)
  }, [])

  return (
    <p className="text-small text-dim tabular">
      {location}
      {time ? `, ${time}` : ''}
    </p>
  )
}

/** Plain text footer control to open/close Terminal Mode. */
export function FooterTerminalButton() {
  const { open, toggle } = useTerminal()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={open}
      aria-label="Toggle terminal mode"
      className="inline-flex min-h-[44px] items-center gap-1.5 text-small text-dim transition-colors duration-200 hover:text-signal aria-pressed:text-signal"
    >
      <span>Terminal</span>
      <span aria-hidden className="text-dim/70">
        (`)
      </span>
    </button>
  )
}
