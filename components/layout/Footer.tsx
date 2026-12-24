import Link from 'next/link'
import { ArrowUp, ArrowUpRight, FileText } from 'lucide-react'
import { siteConfig as defaultSite } from '@/data'
import type { SiteConfig } from '@/types/content'
import {
  CopyEmailButton,
  DhakaClock,
  FooterMotionShell,
  FooterTerminalButton,
} from '@/components/layout/FooterUtilities'

const FOOTER_NAV = [
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Research', href: '/#research' },
  { label: 'Education', href: '/#education' },
  { label: 'Certifications', href: '/certifications' },
  { label: 'Contact', href: '/#contact' },
] as const

/**
 * Deep Pine Ink colophon footer with a smooth bottom-to-top scroll reveal.
 * Inverts the mineral off-white page ground as a full-stop visual bookend to the Hero.
 */
export default function Footer({ site = defaultSite }: { site?: SiteConfig }) {
  const siteConfig = site
  const profiles = [
    { label: 'GitHub', href: siteConfig.github },
    { label: 'LinkedIn', href: siteConfig.linkedin },
    { label: 'Kaggle', href: siteConfig.kaggle },
    { label: 'Codeforces', href: siteConfig.codeforces },
    { label: 'CodeChef', href: siteConfig.codechef },
  ].filter((p) => Boolean(p.href))

  return (
    <FooterMotionShell className="relative overflow-hidden bg-bone text-ink">
      {/* Quiet emerald/copper atmospheric horizon wash (no grid) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(60% 60% at 18% 0%, rgb(var(--signal) / 0.22) 0%, transparent 70%), radial-gradient(45% 55% at 88% 0%, rgb(var(--tertiary) / 0.14) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-page px-5 pb-8 pt-12 sm:px-8 sm:pt-14 lg:px-12">
        {/* Top 3-column band */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Identity column */}
          <div className="lg:col-span-5">
            <p className="font-body text-small italic text-heat-5">{siteConfig.title}</p>
            <p className="mt-2.5 max-w-[40ch] font-body text-body text-ink/80">
              {siteConfig.tagline}
            </p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="mt-4 inline-flex min-h-[40px] items-center font-display text-small font-medium text-ink underline decoration-ink/30 underline-offset-[0.28em] transition-colors duration-200 hover:text-heat-2 hover:decoration-heat-2"
            >
              {siteConfig.email}
            </a>
          </div>

          {/* Site directory */}
          <nav aria-label="Footer navigation" className="lg:col-span-4">
            <p className="font-display text-small font-medium text-ink/55">Navigate</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[38px] items-center font-display text-small text-ink/80 transition-colors duration-200 hover:text-heat-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Quick utilities */}
          <div className="lg:col-span-3">
            <p className="font-display text-small font-medium text-ink/55">Quick actions</p>
            <div className="mt-3 flex flex-col items-start gap-1">
              <CopyEmailButton email={siteConfig.email} tone="dark" label="Copy email" />
              <a
                href={siteConfig.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 font-display text-small text-ink/75 transition-colors duration-200 hover:text-heat-2"
              >
                <FileText size={14} aria-hidden />
                <span>Resume PDF</span>
                <ArrowUpRight size={13} aria-hidden className="opacity-70" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <FooterTerminalButton tone="dark" />
              <a
                href="#top"
                aria-label="Back to top"
                className="inline-flex min-h-[40px] items-center gap-2 font-display text-small text-ink/75 transition-colors duration-200 hover:text-heat-2"
              >
                <ArrowUp size={14} aria-hidden />
                <span>Back to top</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom colophon bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-ink/15 pt-5 text-small sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-ink/70">
            <p>
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {siteConfig.name}
            </p>
            <DhakaClock location={siteConfig.location} tone="dark" />
          </div>

          {profiles.length > 0 && (
            <ul aria-label="External profiles" className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {profiles.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center font-display text-small text-ink/70 transition-colors duration-200 hover:text-heat-2"
                  >
                    {l.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </FooterMotionShell>
  )
}
