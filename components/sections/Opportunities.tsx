import Section from '@/components/ui/Section'
import { opportunitiesContent as defaultOpportunities } from '@/data'
import type { OpportunitiesContent } from '@/types/content'

export default function Opportunities({
  opportunities = defaultOpportunities,
}: {
  opportunities?: OpportunitiesContent
}) {
  return (
    <Section
      id="looking-for"
      title={opportunities.title}
      intro={opportunities.intro}
    >
      <ul className="divide-y divide-line border-y border-line">
        {opportunities.roles.map((r, idx) => (
          <li key={`${r.title}-${idx}`} className="py-8">
            <h3 className="font-display text-heading font-semibold stretch-condensed text-bone">
              {r.title}
            </h3>
            <p className="mt-3 max-w-[62ch] text-dim">{r.desc}</p>
            <p className="mt-3 text-small text-bone">{r.tags.join(', ')}</p>
          </li>
        ))}
      </ul>
      {opportunities.closingNote && (
        <p className="mt-8 max-w-[62ch] font-body text-lead text-bone">
          {opportunities.closingNote}
        </p>
      )}
    </Section>
  )
}
