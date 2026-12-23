import Section from '@/components/ui/Section'
import { experience as defaultExperience } from '@/data'
import type { Experience as ExperienceItem, ExperiencePoint } from '@/types'

/** Bullet list; a labelled point renders as "Label: text" with the label emphasised. */
function Points({ points, className = '' }: { points: ExperiencePoint[]; className?: string }) {
  return (
    <ul className={`max-w-[62ch] list-disc space-y-3 pl-5 text-dim marker:text-line ${className}`}>
      {points.map((p, idx) => {
        const key = `${typeof p === 'string' ? p : p.label}-${idx}`
        return (
          <li key={key}>
            {typeof p === 'string' ? (
              p
            ) : (
              <>
                <span className="text-bone">{p.label}:</span> {p.text}
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default function Experience({
  items = defaultExperience,
}: {
  items?: ExperienceItem[]
}) {
  return (
    <Section
      id="experience"
      title="Experience"
      intro="Roles and responsibilities that shaped how I teach, collaborate, and build with technical clarity."
    >
      <ol className="divide-y divide-line">
        {items.map((job) => {
          // location / type are optional: show only what is actually known
          const meta = [job.duration, job.location, job.type].filter(Boolean).join('; ')
          return (
            <li key={job.id} className="py-10 first:pt-0 last:pb-0">
              <h3 className="font-display text-heading font-semibold text-bone">{job.role}</h3>
              <p className="mt-2 text-bone">{job.organization}</p>
              <p className="text-small text-dim">{meta}</p>

              {job.project && (
                <p className="mt-3 text-small text-dim">
                  <span className="text-bone">Project:</span> {job.project}
                </p>
              )}
              {job.summary && <p className="mt-4 max-w-[62ch] text-dim">{job.summary}</p>}

              {job.responsibilities && <Points points={job.responsibilities} className="mt-6" />}

              {job.groups?.map((g, gi) => (
                <div key={`${g.title}-${gi}`} className="mt-8">
                  <h4 className="font-display font-semibold text-bone">{g.title}</h4>
                  <Points points={g.points} className="mt-3" />
                </div>
              ))}

              {job.technologies && (
                <p className="mt-6 max-w-[62ch] text-small text-dim">
                  <span className="text-bone">Technologies:</span> {job.technologies.join(', ')}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
