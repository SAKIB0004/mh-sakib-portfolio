import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Section from '@/components/ui/Section'
import CertificateCard from '@/components/ui/CertificateCard'
import { certifications as defaultCertifications } from '@/data'
import type { Certification } from '@/types'

export default function Certifications({
  items = defaultCertifications,
}: {
  items?: Certification[]
}) {
  const featured = items.filter((c) => c.featured)
  const display = featured.length > 0 ? featured : items.slice(0, 6)
  const hasMore = items.length > display.length

  return (
    <Section
      id="certifications"
      title="Certifications"
      intro="Verified certifications and learning milestones that support my practical AI/ML, agentic systems, and production-oriented engineering skill set."
    >
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
        {display.map((cert) => (
          <CertificateCard key={cert.id} cert={cert} />
        ))}
      </div>

      {hasMore && (
        <Link
          href="/certifications"
          className="group mt-14 inline-flex min-h-[48px] items-center gap-3 font-display text-heading font-semibold stretch-condensed text-bone transition-colors hover:text-signal"
        >
          View all {items.length} certifications
          <ArrowRight
            aria-hidden
            className="transition-transform duration-300 group-hover:translate-x-1.5"
          />
        </Link>
      )}
    </Section>
  )
}
