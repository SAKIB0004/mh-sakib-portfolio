import rawContent from './content.json'
import type { PortfolioContent, Project } from '@/types/content'

/**
 * Static bundled snapshot of `data/content.json` (Edge-safe, zero `fs` imports).
 * Server components read live updates via `getContent()` in `lib/content.ts`.
 */
export const defaultContent = rawContent as PortfolioContent

export const siteConfig = defaultContent.site
export const heroContent = defaultContent.hero
export const aboutContent = defaultContent.about
export const skillGroups = defaultContent.skillGroups
export const experience = defaultContent.experience
export const projects = defaultContent.projects
export const publications = defaultContent.publications
export const education = defaultContent.education
export const achievements = defaultContent.achievements
export const certifications = defaultContent.certifications
export const featuredCertificationIds = certifications
  .filter((c) => c.featured)
  .map((c) => c.id)
export const inspirations = defaultContent.inspirations
export const opportunitiesContent = defaultContent.opportunities

export const categoryLabels: Record<Project['category'], string> = {
  nlp: 'NLP / LLMs',
  cv: 'Computer Vision',
  ml: 'Machine Learning',
  fullstack: 'Full Stack',
  research: 'Research',
}

export const navLinks = [
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Research', href: '/#research' },
  { label: 'Education', href: '/#education' },
  { label: 'Certifications', href: '/#certifications' },
  { label: 'Contact', href: '/#contact' },
] as const
