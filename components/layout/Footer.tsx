import { ArrowUp } from 'lucide-react'
import { siteConfig as defaultSite } from '@/data'
import type { SiteConfig } from '@/types/content'
import TextLink from '@/components/ui/TextLink'
import {
  CopyEmailButton,
  DhakaClock,
  FooterTerminalButton,
} from '@/components/layout/FooterUtilities'

/**
 * Minimal full-bleed frosted glass footer (Layout C).
 * Drops repeated section nav since the top Tubelight navbar stays visible.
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
    <footer className="relative mt-section overflow-hidden border-t border-line bg-ink-raised/75 backdrop-blur-[16px] backdrop-saturate-125">
      {/* Quiet grid backing echoing HeatField so the frost has subtle texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(var(--bone) / 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--bone) / 0.04) 1px, transparent 1px), linear-gradient(to top, rgb(var(--signal) / 0.06) 0%, rgb(var(--tertiary) / 0.04) 45%, transparent 75%)',
          backgroundSize: '48px 48px, 48px 48px, 100% 100%',
        }}
      />

      <div className="mx-auto max-w-page px-5 pb-6 pt-10 sm:px-8 sm:pt-12 lg:px-12">
        {/* Primary row: email left, actions right */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
          <a
            href={`mailto:${siteConfig.email}`}
            className="break-all font-display text-heading font-semibold stretch-condensed text-bone transition-colors duration-200 hover:text-signal sm:break-normal"
          >
            {siteConfig.email}
          </a>

          <div className="flex shrink-0 items-center gap-6">
            <CopyEmailButton email={siteConfig.email} />
            <a
              href={siteConfig.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center text-small text-dim underline decoration-line underline-offset-[0.28em] transition-colors duration-200 hover:text-signal hover:decoration-signal"
            >
              Resume
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </div>
        </div>

        {/* Social profiles row */}
        <ul
          aria-label="External profiles"
          className="mt-4 flex flex-wrap gap-x-6 gap-y-1 sm:mt-5"
        >
          {profiles.map((l) => (
            <li key={l.label}>
              <TextLink
                href={l.href}
                external
                className="inline-flex min-h-[44px] items-center text-small text-dim no-underline decoration-transparent hover:text-signal"
              >
                {l.label}
              </TextLink>
            </li>
          ))}
        </ul>

        {/* Bottom colophon bar */}
        <div className="mt-6 flex flex-col gap-2 border-t border-line pt-4 text-small text-dim sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <p>© {new Date().getFullYear()} {siteConfig.name}</p>
            <DhakaClock location={siteConfig.location} />
          </div>

          <div className="flex items-center gap-6">
            <FooterTerminalButton />
            <a
              href="#top"
              aria-label="Back to top"
              className="inline-flex min-h-[44px] items-center gap-1.5 transition-colors duration-200 hover:text-signal"
            >
              Top <ArrowUp size={15} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
