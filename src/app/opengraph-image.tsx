import { OG_SIZE, ogCard } from '@/lib/og-card'

export const alt = 'ET AI Academy: Bringing AI Down to Earth'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogCard({
    title: 'AI, explained like you’re five.',
    line: 'Free, plain-English lessons on how AI works and how to use it.',
  })
}
