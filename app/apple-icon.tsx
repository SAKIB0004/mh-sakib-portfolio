import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#1E2D26',
          borderRadius: '36px',
          color: '#F5F6F3',
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          gap: 12,
        }}
      >
        <span>MHS</span>
        <div
          style={{
            width: 104,
            height: 10,
            borderRadius: 5,
            background: '#0F766E',
          }}
        />
      </div>
    ),
    { ...size }
  )
}
