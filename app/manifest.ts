import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { site } = await getContent()
  return {
    name: `${site.name} — ${site.title}`,
    short_name: 'MH Sakib',
    description: site.tagline,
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
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  }
}
