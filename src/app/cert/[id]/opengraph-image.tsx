import { ImageResponse } from 'next/og'
import { getCert } from '@/lib/public-shares'

// Branded OG card for shared certificates. Edge runtime.
export const runtime = 'edge'
export const alt = 'Certificate of Achievement — ET AI Academy'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const cert = await getCert((await params).id)
  const learner = (cert?.learner_name ?? 'An Academy learner').slice(0, 60)
  const label = (cert?.label ?? 'Academy Achievement').slice(0, 60)
  const emoji = cert?.emoji ?? '🏅'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#040C24',
          backgroundImage:
            'radial-gradient(700px 350px at 80% 0%, rgba(10,114,210,0.35), transparent), radial-gradient(500px 300px at 10% 100%, rgba(244,158,8,0.15), transparent)',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            border: '3px solid #C9A84C',
            borderRadius: 24,
            padding: '48px 88px',
            backgroundColor: 'rgba(6,18,51,0.85)',
          }}
        >
          <div style={{ color: '#7FD6FF', fontSize: 22, letterSpacing: 8, fontWeight: 700 }}>
            ET AI ACADEMY
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 40, fontWeight: 800, marginTop: 8 }}>
            Certificate of Achievement
          </div>
          <div style={{ fontSize: 90, marginTop: 20 }}>{emoji}</div>
          <div style={{ color: '#F49E08', fontSize: 52, fontWeight: 800, marginTop: 16 }}>
            {learner}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 30, marginTop: 12 }}>
            reached {label} on the Academy Ladder
          </div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 20, marginTop: 24 }}>
            Bringing AI Down to Earth · etai-academy.vercel.app
          </div>
        </div>
      </div>
    ),
    size
  )
}
