'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F5F6F3',
          color: '#1E2D26',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          padding: '24px',
        }}
      >
        <main style={{ maxWidth: '480px' }}>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Something went wrong</h1>
          <p style={{ color: '#56665E', lineHeight: 1.6 }}>
            A critical error prevented the application from loading.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '16px',
              padding: '12px 20px',
              borderRadius: '4px',
              border: 'none',
              background: '#0F766E',
              color: '#FFFFFF',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload page
          </button>
        </main>
      </body>
    </html>
  )
}
