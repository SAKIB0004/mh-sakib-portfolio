import Section from '@/components/ui/Section'
import SkillsList from '@/components/sections/SkillsList'
import { skillGroups as defaultSkillGroups } from '@/data'
import type { SkillGroup } from '@/types/content'

export default function Skills({
  groups = defaultSkillGroups,
}: {
  groups?: SkillGroup[]
}) {
  return (
    <Section
      id="skills"
      title="Stack & strengths"
      intro="The technical foundation behind my workflows in machine learning, retrieval systems, and product-oriented engineering."
    >
      <SkillsList groups={groups} />
    </Section>
  )
}
