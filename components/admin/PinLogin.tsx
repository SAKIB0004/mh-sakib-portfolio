'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock } from 'lucide-react'
import type { StorageMode } from '@/lib/content'

interface PinLoginProps {
  pinConfigured: boolean
  mode: StorageMode
  onAuthenticated: () => void
}

export default function PinLogin({
  pinConfigured,
  mode,
  onAuthenticated,
}: PinLoginProps) {
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pin.trim()) {
      setError('Enter your PIN.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error || 'Authentication failed.')
        setLoading(false)
        return
      }
      onAuthenticated()
    } catch {
      setError('Network error while verifying PIN.')
      setLoading(false)
    }
  }

  return (
    <main
      id="main"
      className="flex min-h-[100svh] flex-col items-center justify-center px-5 py-12"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-lg border border-line bg-ink-raised p-7 shadow-sm sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-signal"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 flex-col items-center justify-center rounded-[6px] bg-bone font-display text-xs font-extrabold leading-none tracking-tight text-ink">
              <span>MHS</span>
              <span aria-hidden className="mt-1 h-[2px] w-5 rounded-full bg-signal" />
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-ink text-signal">
              <Lock size={14} aria-hidden />
            </span>
          </div>
          <span className="rounded border border-line bg-ink px-2.5 py-1 font-display text-xs font-medium text-dim">
            {mode === 'github' ? 'GitHub CMS' : 'Local JSON'}
          </span>
        </div>

        <h1 className="mt-5 font-display text-heading font-bold stretch-condensed text-bone">
          Portfolio Admin
        </h1>
        <p className="mt-1.5 text-small text-dim">
          Enter your admin PIN to edit and publish portfolio content.
        </p>

        {!pinConfigured && (
          <div
            role="alert"
            className="mt-5 rounded-md border border-tertiary/40 bg-tertiary/10 p-3.5 text-xs leading-relaxed text-bone"
          >
            <p className="font-display font-semibold text-tertiary">
              ADMIN_PIN is not configured
            </p>
            <p className="mt-1 text-dim">
              Add <code className="font-mono text-bone">ADMIN_PIN=your-pin</code> to{' '}
              <code className="font-mono text-bone">.env.local</code> (and Vercel
              Environment Variables) then restart the server.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-pin"
              className="mb-1.5 block font-display text-small font-medium text-bone"
            >
              PIN
            </label>
            <div className="relative">
              <KeyRound
                size={16}
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dim"
              />
              <input
                id="admin-pin"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="current-password"
                autoFocus
                disabled={loading || !pinConfigured}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Enter PIN"
                className="min-h-[46px] w-full rounded-[4px] border border-line bg-ink pl-10 pr-11 font-mono text-base tracking-[0.2em] text-bone placeholder:tracking-normal placeholder:text-dim/60 focus:border-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-dim hover:text-bone"
              >
                {showPin ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-small text-spidey">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !pinConfigured}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-[4px] bg-signal px-5 py-3 font-display text-small font-semibold text-white transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Verifying…' : 'Unlock admin'}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-4">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2 text-small text-dim transition-colors hover:text-signal"
          >
            <ArrowLeft size={15} aria-hidden /> Back to portfolio
          </Link>
        </div>
      </div>
    </main>
  )
}
