import Section from '@/components/ui/Section'
import InteractiveCardGallery from '@/components/ui/3d-interactive-card-gallery'
import { inspirations as defaultInspirations } from '@/data'
import type { InspirationItem } from '@/types'

export default function Inspiration({
  items = defaultInspirations,
}: {
  items?: InspirationItem[]
}) {
  if (items.length === 0) return null
  const cards = items.map(({ id, title, poster }) => ({ id, title, image: poster }))

  return (
    <Section
      id="inspiration"
      title="Cinematic origins of my curiosity"
      intro="A small collection of films and programmes that sparked my imagination long before I built systems of my own."
    >
      <InteractiveCardGallery cards={cards} label="Films that inspired me" />
    </Section>
  )
}
