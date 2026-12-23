'use client'

import { useRouter } from 'next/navigation'
import { WebShotButton } from '@/components/ui/web-shot-button'

/**
 * The hero's single call to action. Hero.tsx is a server component, so the
 * click handler lives in this small client wrapper. It goes to the Projects
 * section (a plain in-page navigation: no web-sling transition).
 */
export default function ExploreProjectsButton({ label = 'Explore projects' }: { label?: string }) {
  const router = useRouter()
  return (
    <WebShotButton onClick={() => router.push('/#projects')}>
      {label}
    </WebShotButton>
  )
}
