import { projects as defaultProjects } from '@/data'
import type { Project } from '@/types'
import ProjectsExhibition from './ProjectsExhibition'

export default function Projects({
  items = defaultProjects,
}: {
  items?: Project[]
}) {
  return <ProjectsExhibition items={items} />
}
