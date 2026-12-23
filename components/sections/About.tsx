import Section from '@/components/ui/Section'
import { aboutContent as defaultAbout } from '@/data'
import type { AboutContent } from '@/types/content'

export default function About({ about = defaultAbout }: { about?: AboutContent }) {
  return (
    <Section
      id="about"
      title={about.title}
      intro={about.intro}
      className="mt-6 sm:mt-8"
    >
      <div className="max-w-[62ch] space-y-6">
        {about.paragraphs.map((text, idx) => (
          <p
            key={idx}
            className={idx === 0 ? 'font-body text-lead text-bone' : 'text-dim'}
          >
            {text}
          </p>
        ))}
      </div>

      {about.strengths.length > 0 && (
        <dl className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {about.strengths.map((s, idx) => (
            <div key={`${s.term}-${idx}`} className="border-t border-line pt-5">
              <dt className="font-display text-heading font-semibold stretch-condensed text-bone">
                {s.term}
              </dt>
              <dd className="mt-2 text-dim">{s.desc}</dd>
            </div>
          ))}
        </dl>
      )}

      {about.dayToDay.length > 0 && (
        <p className="mt-10 max-w-[62ch] text-small text-dim">
          <span className="text-bone">Day to day:</span> {about.dayToDay.join(', ')}.
        </p>
      )}
    </Section>
  )
}
