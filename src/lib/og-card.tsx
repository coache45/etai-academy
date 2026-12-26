import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

/** Navy and gold link-preview picture, matching the certificate and share cards. */
export function ogCard({ title, line }: { title: string; line: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#1B2A4A',
          padding: 72,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', color: '#C9A84C', fontSize: 34, fontWeight: 700 }}>ET AI Academy</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div
            style={{
              display: 'flex',
              color: '#FFFFFF',
              fontSize: title.length > 45 ? 56 : 68, // the longest titles still fit
              fontWeight: 800,
              lineHeight: 1.15,
            }}
          >
            {title}
          </div>
          <div style={{ display: 'flex', color: 'rgba(255,255,255,0.8)', fontSize: 34, lineHeight: 1.35 }}>{line}</div>
        </div>
        <div style={{ display: 'flex', color: '#C9A84C', fontSize: 28 }}>Bringing AI Down to Earth</div>
      </div>
    ),
    OG_SIZE,
  )
}
