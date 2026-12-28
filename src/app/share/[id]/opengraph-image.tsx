import { ImageResponse } from 'next/og'
import { getShare } from '@/lib/public-shares'

// Branded OG card for shared Ada answers. Edge runtime.
export const runtime = 'edge'
export const alt = 'Ada answers — ET AI Academy'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const share = await getShare((await params).id)
  const question = (share?.question ?? 'Ask Ada anything').slice(0, 120)
  const answer = (share?.answer ?? 'Plain-English answers from the free AI Academy.').slice(0, 220)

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
          padding: 64,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: '#C9A84C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
            }}
          >
            🤖
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ color: '#C9A84C', fontSize: 28, fontWeight: 700 }}>Ada · ET AI Academy</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 20 }}>Bringing AI Down to Earth</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ color: '#FFFFFF', fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>
            {question}
          </div>
          <div
            style={{
              color: 'rgba(255,255,255,0.75)',
              fontSize: 28,
              lineHeight: 1.4,
              padding: 28,
              backgroundColor: 'rgba(201,168,76,0.12)',
              borderLeft: '6px solid #C9A84C',
              borderRadius: 12,
            }}
          >
            {answer}
          </div>
        </div>

        <div style={{ display: 'flex', color: 'rgba(255,255,255,0.45)', fontSize: 22 }}>
          Explained like you&apos;re five · etai-academy.vercel.app
        </div>
      </div>
    ),
    size
  )
}
