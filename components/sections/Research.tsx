import { ArrowUpRight, ChevronDown } from 'lucide-react'
import Section from '@/components/ui/Section'
import { publications as defaultPublications } from '@/data'
import type { Publication } from '@/types'

export default function Research({
  items = defaultPublications,
}: {
  items?: Publication[]
}) {
  return (
    <Section
      id="research"
      title="Publications & ongoing research"
      intro="Papers and ongoing work that turn technical questions into structured investigation and measurable contribution."
      topBorder={false}
      className="mt-10 sm:mt-12"
    >
      <ul className="divide-y divide-line border-y border-line">
        {items.map((pub, i) => {
          const accepted = pub.status.startsWith('Accepted')
          return (
            <li key={pub.id}>
              {/* Native disclosure: keyboard/AT accessible with no client JS */}
              <details className="group py-7" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 [&::-webkit-details-marker]:hidden">
                  <div>
                    <p className="flex items-center gap-2.5 text-small text-dim">
                      <span
                        aria-hidden
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          accepted ? 'bg-signal' : 'bg-tertiary/75'
                        }`}
                      />
                      {pub.status}
                    </p>
                    <h3 className="mt-3 max-w-[40ch] font-display text-heading font-semibold text-bone transition-colors group-hover:text-signal">
                      {pub.title}
                    </h3>
                  </div>
                  <ChevronDown
                    aria-hidden
                    className="mt-2 shrink-0 text-dim transition-transform duration-300 group-open:rotate-180"
                  />
                </summary>

                <div className="mt-5 max-w-[62ch] space-y-4">
                  {pub.venue && <p className="text-small text-dim">{pub.venue}</p>}
                  <p className="text-bone/90">{pub.abstract}</p>
                  <p className="text-small text-dim">
                    <span className="text-bone">Authors:</span> {pub.authors.join(', ')}
                  </p>
                  <p className="text-small text-dim">
                    <span className="text-bone">Methods:</span> {pub.tech.join(', ')}
                  </p>
                  {(pub.link || pub.doi) && (
                    <a
                      href={pub.link || `https://doi.org/${pub.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-small font-medium text-signal transition-colors hover:text-tertiary"
                    >
                      {pub.doi ? `DOI: ${pub.doi}` : 'Read paper'}
                      <ArrowUpRight size={15} aria-hidden />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
