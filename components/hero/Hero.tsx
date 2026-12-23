import { heroContent as defaultHero, siteConfig as defaultSite } from '@/data'
import type { HeroContent, SiteConfig } from '@/types/content'
import SaliencyName from './SaliencyName'
import ExploreProjectsButton from './ExploreProjectsButton'

export default function Hero({
  site = defaultSite,
  hero = defaultHero,
}: {
  site?: SiteConfig
  hero?: HeroContent
}) {
  return (
    <section
      aria-label="Introduction"
      className="relative flex flex-col justify-start overflow-x-clip px-5 pb-0 pt-20 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-page">
        <p className="mb-2 max-w-[36ch] font-body text-lead italic text-tertiary">
          {site.title}
        </p>

        <SaliencyName lines={hero.nameLines} />

        <div className="mt-6 grid gap-6 lg:mt-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-7">
            <p className="max-w-[48ch] font-body text-lead text-bone">
              {site.tagline}
            </p>
            {hero.facts.length > 0 && (
              <dl className="flex max-w-[48ch] flex-wrap gap-x-8 gap-y-3 border-t border-line pt-3">
                {hero.facts.map((f, idx) => (
                  <div key={`${f.label}-${idx}`} className="flex flex-col-reverse">
                    <dt className="text-small text-dim">{f.label}</dt>
                    <dd className="font-display text-heading font-semibold tabular text-bone">
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="flex flex-col gap-2.5 lg:col-span-5 lg:items-end">
            <ExploreProjectsButton label={hero.ctaLabel} />
          </div>
        </div>
      </div>
    </section>
  )
}
