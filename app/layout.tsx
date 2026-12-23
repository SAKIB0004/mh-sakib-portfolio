import type { Metadata, Viewport } from 'next'
import './globals.css'
import { display, body } from '@/lib/fonts'
import { getContent } from '@/lib/content'
import Providers from '@/components/motion/Providers'
import SiteChrome from '@/components/layout/SiteChrome'

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent()
  const description =
    'Computer Science graduate building backend-focused full-stack applications and applied AI/ML systems with Python, Django, FastAPI, PostgreSQL, React, PyTorch, and RAG.'

  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name} — ${site.title}`,
      template: `%s — ${site.name}`,
    },
    description,
    keywords: [
      'Backend',
      'Full Stack',
      'Django',
      'Django REST Framework',
      'FastAPI',
      'PostgreSQL',
      'React',
      'Next.js',
      'AI',
      'Machine Learning',
      'NLP',
      'Computer Vision',
      'RAG',
      'LangChain',
      'LangGraph',
      'PyTorch',
      'Bangladesh',
      'Software Engineer',
    ],
    authors: [{ name: site.name, url: site.github }],
    creator: site.name,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: site.url,
      title: `${site.name} — ${site.title}`,
      description: site.tagline,
      siteName: site.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${site.name} — ${site.title}`,
      description: site.tagline,
    },
    robots: { index: true, follow: true },
  }
}

export const viewport: Viewport = {
  themeColor: '#F5F6F3',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent()
  const { site } = content

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    jobTitle: site.title,
    alumniOf: content.education[0]?.institution ?? 'East West University',
    address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    sameAs: [site.github, site.linkedin, site.kaggle].filter(Boolean),
  }

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Providers>
          <SiteChrome
            site={content.site}
            projects={content.projects}
            skillGroups={content.skillGroups}
          >
            {children}
          </SiteChrome>
        </Providers>
      </body>
    </html>
  )
}
