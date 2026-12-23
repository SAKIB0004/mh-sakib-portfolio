'use client'

import { usePathname } from 'next/navigation'
import WebTransitionProvider from '@/components/spider/WebTransitionProvider'
import TerminalProvider from '@/components/terminal/TerminalProvider'
import ScrollProgress from '@/components/motion/ScrollProgress'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import type { Project, SiteConfig, SkillGroup } from '@/types/content'

interface SiteChromeProps {
  site: SiteConfig
  projects: Project[]
  skillGroups: SkillGroup[]
  children: React.ReactNode
}

/**
 * Renders the portfolio navigation, footer, scroll bar, and interactive overlays
 * on public routes, while keeping `/admin` distraction-free.
 */
export default function SiteChrome({
  site,
  projects,
  skillGroups,
  children,
}: SiteChromeProps) {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) {
    return <>{children}</>
  }

  return (
    <WebTransitionProvider>
      <TerminalProvider data={{ site, projects, skillGroups }}>
        <ScrollProgress />
        <Navbar site={site} />
        {children}
        <Footer site={site} />
      </TerminalProvider>
    </WebTransitionProvider>
  )
}
