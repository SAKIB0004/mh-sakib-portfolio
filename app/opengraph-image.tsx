import { ImageResponse } from 'next/og'
import { siteConfig } from '@/data'

export const runtime = 'edge'
export const alt = `${siteConfig.name} — ${siteConfig.title}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#F5F6F3',
          padding: '72px 80px',
          color: '#1E2D26',
          borderTop: '8px solid #0F766E',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 22,
            color: '#B45309',
            fontWeight: 600,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#B45309',
            }}
          />
          {siteConfig.title}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 800,
              lineHeight: 0.94,
              letterSpacing: '-0.04em',
              textTransform: 'uppercase',
            }}
          >
            {siteConfig.name}
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: '#56665E',
              maxWidth: '900px',
            }}
          >
            {siteConfig.tagline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #DCE0D8',
            paddingTop: 24,
            fontSize: 22,
            color: '#56665E',
          }}
        >
          <span>{siteConfig.location}</span>
          <span style={{ color: '#0F766E', fontWeight: 600 }}>
            {siteConfig.url.replace(/^https?:\/\//, '')}
          </span>
        </div>
      </div>
    ),
    { ...size }
  )
}
