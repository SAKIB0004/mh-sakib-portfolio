import type {
  Achievement,
  Certification,
  Education,
  Experience,
  InspirationItem,
  Project,
  Publication,
} from '@/types'

export type {
  Achievement,
  Certification,
  Education,
  Experience,
  ExperienceGroup,
  ExperiencePoint,
  InspirationItem,
  Project,
  Publication,
} from '@/types'

export interface SocialLabels {
  github: string
  linkedin: string
  kaggle: string
  codeforces: string
  codechef: string
}

export interface SiteConfig {
  name: string
  handle: string
  url: string
  title: string
  tagline: string
  bio: string
  email: string
  location: string
  github: string
  linkedin: string
  kaggle: string
  codeforces: string
  codechef: string
  availableForWork: boolean
  availabilityText: string
  resumeUrl: string
  socialLabels: SocialLabels
}

export interface HeroFact {
  value: string
  label: string
}

export interface HeroContent {
  nameLines: string[]
  ctaLabel: string
  facts: HeroFact[]
}

export interface StrengthItem {
  term: string
  desc: string
}

export interface AboutContent {
  title: string
  intro: string
  paragraphs: string[]
  strengths: StrengthItem[]
  dayToDay: string[]
}

export interface SkillGroup {
  category: string
  items: string[]
}

export interface OpportunityRole {
  title: string
  desc: string
  tags: string[]
}

export interface OpportunitiesContent {
  title: string
  intro: string
  roles: OpportunityRole[]
  closingNote: string
}

export interface PortfolioContent {
  site: SiteConfig
  hero: HeroContent
  about: AboutContent
  skillGroups: SkillGroup[]
  experience: Experience[]
  projects: Project[]
  publications: Publication[]
  education: Education[]
  achievements: Achievement[]
  certifications: Certification[]
  inspirations: InspirationItem[]
  opportunities: OpportunitiesContent
}
