'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Check, Copy, Terminal } from 'lucide-react'
import { useTerminal } from '@/components/terminal/TerminalProvider'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Tone = 'light' | 'dark'

/** Inline copy-email button with accessible live feedback. */
export function CopyEmailButton({
  email,
  tone = 'dark',
  label = 'Copy email',
  className,
}: {
  email: string
  tone?: Tone
  label?: string
  className?: string
}) {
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
      className={cn(
        'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[4px] font-display text-small transition-colors duration-200',
        tone === 'light'
          ? 'border border-line bg-ink-raised px-3 py-1.5 text-bone hover:border-signal hover:text-signal'
          : 'text-ink/75 hover:text-heat-2',
        className
      )}
    >
      {copied ? (
        <>
          <Check
            size={14}
            aria-hidden
            className={tone === 'light' ? 'text-signal' : 'text-heat-2'}
          />
          <span className={tone === 'light' ? 'text-signal' : 'text-ink'}>Copied</span>
        </>
      ) : (
        <>
          <Copy size={14} aria-hidden />
          <span>{label}</span>
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </button>
  )
}

/** Client-only live Dhaka time (prevents SSR/hydration mismatch). */
export function DhakaClock({
  location,
  tone = 'dark',
  className,
}: {
  location: string
  tone?: Tone
  className?: string
}) {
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
    <p
      className={cn(
        'text-small tabular',
        tone === 'light' ? 'text-bone' : 'text-ink/70',
        className
      )}
    >
      <span>{location}</span>
      {time && (
        <span className={tone === 'light' ? 'ml-2 text-dim' : 'ml-2 text-ink/50'}>
          {time}
        </span>
      )}
    </p>
  )
}

/** Footer control to open/close Terminal Mode. */
export function FooterTerminalButton({
  tone = 'dark',
  className,
}: {
  tone?: Tone
  className?: string
}) {
  const { open, toggle } = useTerminal()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={open}
      aria-label="Toggle terminal mode"
      className={cn(
        'inline-flex min-h-[40px] cursor-pointer items-center gap-2 font-display text-small transition-colors duration-200',
        tone === 'light'
          ? 'text-dim hover:text-signal aria-pressed:text-signal'
          : 'text-ink/75 hover:text-heat-2 aria-pressed:text-heat-2',
        className
      )}
    >
      <Terminal size={14} aria-hidden />
      <span>Terminal</span>
      <kbd
        aria-hidden
        className={cn(
          'rounded px-1.5 py-0.5 font-mono text-[11px]',
          tone === 'light'
            ? 'border border-line bg-ink text-dim'
            : 'border border-ink/20 bg-ink/10 text-ink/60'
        )}
      >
        `
      </kbd>
    </button>
  )
}

/** Scroll-triggered bottom-to-top rise wrapper for the footer. */
export function FooterMotionShell({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.12 })
  const reduced = useReducedMotion()

  return (
    <div ref={ref} className="mt-12 overflow-hidden sm:mt-14">
      <motion.footer
        data-reveal
        initial={reduced ? false : { y: 56, opacity: 0 }}
        animate={inView || reduced ? { y: 0, opacity: 1 } : undefined}
        transition={{ duration: 0.72, ease: ease.out }}
        className={className}
      >
        {children}
      </motion.footer>
    </div>
  )
}
