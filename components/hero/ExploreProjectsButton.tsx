'use client'

import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { WebShotButton } from '@/components/ui/web-shot-button'

/**
 * The hero's single call to action. Hero.tsx is a server component, so the
 * click handler lives in this small client wrapper. It goes to the Projects
 * section (a plain in-page navigation: no web-sling transition).
 */
export default function ExploreProjectsButton() {
  const router = useRouter()
  return (
    <WebShotButton onClick={() => router.push('/#projects')}>
      Explore projects
      {/* <ArrowRight aria-hidden /> */}
    </WebShotButton>
  )
}
