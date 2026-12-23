import type { MetadataRoute } from 'next'
import { siteConfig } from '@/data'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — ${siteConfig.title}`,
    short_name: 'MH Sakib',
    description: siteConfig.tagline,
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F6F3',
    theme_color: '#F5F6F3',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  }
}
