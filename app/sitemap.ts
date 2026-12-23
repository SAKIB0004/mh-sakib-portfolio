import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site, projects } = await getContent()
  const now = new Date()
  return [
    { url: site.url, lastModified: now, priority: 1 },
    { url: `${site.url}/certifications`, lastModified: now, priority: 0.6 },
    ...projects.map((p) => ({
      url: `${site.url}/projects/${p.id}`,
      lastModified: now,
      priority: 0.7,
    })),
  ]
}
