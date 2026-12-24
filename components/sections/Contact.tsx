'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle, Download, Send } from 'lucide-react'
import MaskReveal from '@/components/motion/MaskReveal'
import { buttonClasses } from '@/components/ui/Button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { CopyEmailButton } from '@/components/layout/FooterUtilities'
import { siteConfig as defaultSite } from '@/data'
import type { SiteConfig } from '@/types/content'

type FormState = 'idle' | 'loading' | 'success' | 'error'

const TOPICS = [
  { id: 'role', label: 'Role or hiring', subject: 'Engineering role inquiry' },
  { id: 'project', label: 'Product build', subject: 'Project collaboration' },
  { id: 'research', label: 'AI / ML research', subject: 'Research collaboration' },
  { id: 'hello', label: 'General note', subject: '' },
] as const

const MAX_MESSAGE = 2000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const field =
  'w-full rounded-[4px] border border-line bg-ink px-3.5 py-2.5 font-body text-small text-bone placeholder:text-dim/70 transition-colors duration-200 hover:border-dim/50 focus:border-signal focus:bg-ink-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:cursor-not-allowed disabled:opacity-60'

/**
 * D1 — Exaggerated Minimalism + accessible Radix/shadcn Dialog.
 * Compact ~200px footprint on the page with monumental interactive headline CTA
 * and a single-line email / CV action bar directly above the Pine Ink footer.
 */
export default function Contact({ site = defaultSite }: { site?: SiteConfig }) {
  const siteConfig = site
  const [open, setOpen] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState('')
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [state, setState] = useState<FormState>('idle')
  const [error, setError] = useState('')
  const resetTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const handleTopicClick = (topic: (typeof TOPICS)[number]) => {
    if (selectedTopic === topic.id) {
      setSelectedTopic('')
      return
    }
    setSelectedTopic(topic.id)
    setFormData((prev) => ({ ...prev, subject: topic.subject }))
    if (state === 'error') {
      setState('idle')
      setError('')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (name === 'subject') setSelectedTopic('')
    if (state === 'error') {
      setState('idle')
      setError('')
    }
  }

  const fail = (message: string) => {
    setError(message)
    setState('error')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!formData.name.trim()) return fail('Enter your name to send a message.')
    if (!formData.email.trim()) return fail('Enter your email so I can reply.')
    if (!EMAIL_RE.test(formData.email.trim())) return fail('Enter a valid email address.')
    if (!formData.message.trim()) return fail('Write a short message before sending.')

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
    if (!accessKey) {
      return fail('Contact form is not configured. Email me directly instead.')
    }

    setState('loading')
    setError('')

    try {
      const subject = formData.subject.trim() || `Portfolio inquiry from ${formData.name.trim()}`
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject,
          message: formData.message.trim(),
          botcheck: false,
        }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) return fail(data.message || 'Could not deliver message.')

      setState('success')
      setSelectedTopic('')
      setFormData({ name: '', email: '', subject: '', message: '' })
      resetTimer.current = setTimeout(() => {
        setState('idle')
        setOpen(false)
      }, 2200)
    } catch {
      fail('Network error while sending. Try again or use direct email.')
    }
  }

  const loading = state === 'loading'
  const resumeFilename =
    siteConfig.resumeUrl.split('?')[0].split('/').pop() || 'Mahmudul_Haque_Sakib_CV.pdf'

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="mt-section scroll-mt-24 px-5 sm:px-8 lg:px-12"
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <div className="mx-auto max-w-page border-t border-line pt-10 lg:pt-12">
          {/* Quiet Copper Availability Badge */}
          {siteConfig.availableForWork && siteConfig.availabilityText && (
            <div className="mb-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-tertiary/25 bg-tertiary/10 px-3.5 py-1 font-body text-small italic text-tertiary">
                <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-tertiary" />
                <span>{siteConfig.availabilityText}</span>
              </span>
            </div>
          )}

          {/* Exaggerated Minimalism: Monumental clickable CTA row */}
          <h2 className="w-full">
            <DialogTrigger asChild>
              <button
                type="button"
                aria-describedby="contact-trigger-hint"
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
              >
                <MaskReveal
                  as="span"
                  id="contact-title"
                  className="block font-display text-[clamp(2.5rem,7.2vw,6.25rem)] font-bold leading-[0.92] tracking-[-0.035em] stretch-condensed text-bone transition-colors duration-200 group-hover:text-signal"
                >
                  Let’s build together
                </MaskReveal>

                <span id="contact-trigger-hint" className="sr-only">
                  Open message composer
                </span>

                <span
                  aria-hidden
                  className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-signal text-white transition-all duration-300 ease-out group-hover:scale-105 group-hover:bg-bone sm:h-16 sm:w-16 lg:h-20 lg:w-20"
                >
                  <ArrowUpRight
                    size={28}
                    className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:h-8 sm:w-8"
                  />
                </span>
              </button>
            </DialogTrigger>
          </h2>

          {/* Compact single-line action bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4 text-small">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${siteConfig.email}`}
                className="break-all font-display font-semibold text-bone underline decoration-line underline-offset-[0.28em] transition-colors duration-200 hover:text-signal hover:decoration-signal sm:break-normal"
              >
                {siteConfig.email}
              </a>
              <CopyEmailButton email={siteConfig.email} tone="light" label="Copy" />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 font-display font-semibold text-signal transition-colors duration-200 hover:text-bone"
                >
                  <span>Write a message</span>
                  <ArrowUpRight size={15} aria-hidden />
                </button>
              </DialogTrigger>

              <span aria-hidden className="hidden h-4 w-px bg-line sm:inline-block" />

              <a
                href={siteConfig.resumeUrl}
                download={resumeFilename}
                className="inline-flex min-h-[40px] items-center gap-1.5 font-display font-semibold text-bone transition-colors duration-200 hover:text-signal"
              >
                <Download size={15} aria-hidden />
                <span>Download CV</span>
              </a>

              <a
                href={siteConfig.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1 font-display text-dim transition-colors duration-200 hover:text-signal"
              >
                <span>Preview PDF</span>
                <ArrowUpRight size={14} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>

        {/* Accessible Radix/shadcn Message Composer Dialog */}
        <DialogContent>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-signal"
          />

          <DialogHeader>
            <DialogTitle>Start a conversation</DialogTitle>
            <DialogDescription>
              Delivered straight to my inbox — usually replies within 24 hours from{' '}
              {siteConfig.location}.
            </DialogDescription>
          </DialogHeader>

          <div
            role="group"
            aria-label="Conversation topic"
            className="mt-4 flex flex-wrap gap-1.5"
          >
            {TOPICS.map((topic) => {
              const active = selectedTopic === topic.id
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={active}
                  disabled={loading}
                  onClick={() => handleTopicClick(topic)}
                  className={`min-h-[34px] cursor-pointer rounded-[4px] border px-3 py-1 font-display text-xs font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                    active
                      ? 'border-signal bg-signal text-white'
                      : 'border-line bg-ink text-bone hover:border-signal/60 hover:text-signal'
                  }`}
                >
                  {topic.label}
                </button>
              )
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4" aria-describedby="form-status">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1 block font-display text-xs font-semibold text-bone"
                >
                  Name <span className="font-normal text-dim">(required)</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  maxLength={100}
                  required
                  value={formData.name}
                  onChange={handleChange}
                  disabled={loading}
                  className={field}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1 block font-display text-xs font-semibold text-bone"
                >
                  Email <span className="font-normal text-dim">(required)</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  maxLength={254}
                  required
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  className={field}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1 block font-display text-xs font-semibold text-bone"
              >
                Subject <span className="font-normal text-dim">(optional)</span>
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Role, backend build, or research collaboration"
                maxLength={150}
                value={formData.subject}
                onChange={handleChange}
                disabled={loading}
                className={field}
              />
            </div>

            <div>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="contact-message"
                  className="font-display text-xs font-semibold text-bone"
                >
                  Message <span className="font-normal text-dim">(required)</span>
                </label>
                <span className="font-display text-[11px] tabular text-dim">
                  {formData.message.length} / {MAX_MESSAGE}
                </span>
              </div>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                placeholder="Share a bit of context, timeline, or links…"
                maxLength={MAX_MESSAGE}
                required
                value={formData.message}
                onChange={handleChange}
                disabled={loading}
                className={`${field} resize-y`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div id="form-status" className="min-h-[1.25rem] text-small">
                {state === 'success' && (
                  <p role="status" className="flex items-center gap-1.5 text-bone">
                    <CheckCircle size={16} aria-hidden className="shrink-0 text-signal" />
                    <span>Message sent — I’ll reply soon.</span>
                  </p>
                )}
                {state === 'error' && (
                  <p role="alert" className="text-spidey">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`${buttonClasses('primary', 'min-h-[44px] px-5 py-2.5 text-small')} cursor-pointer disabled:cursor-not-allowed disabled:opacity-70`}
              >
                <span>{loading ? 'Sending…' : 'Send message'}</span>
                <Send size={14} aria-hidden />
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
