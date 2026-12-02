'use client'

import { useEffect, useRef } from 'react'

/**
 * Slow cyan star drift on a <canvas> (2026-12-02). Deliberately tiny:
 * 55 particles, one requestAnimationFrame loop, no libraries.
 * - Pauses when the tab is hidden or the canvas is scrolled off screen.
 * - prefers-reduced-motion: draws one still frame and never animates.
 */
const COUNT = 55 // Fibonacci, and under the 60-particle budget
const MAX_SIDE = 610 // CSS px; the hero field is never bigger than this

type Star = { x: number; y: number; r: number; vx: number; vy: number; a: number; tw: number; cyan: boolean }

export default function Starfield({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0
    let h = 0
    let raf = 0
    let onScreen = true
    let stars: Star[] = []

    const seed = () => {
      stars = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.5 + Math.random() * 1.3,
        vx: (Math.random() - 0.5) * 0.06,
        vy: -0.03 - Math.random() * 0.09,
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * Math.PI * 2,
        cyan: Math.random() < 0.618,
      }))
    }

    // Measure the wrapper, never the canvas itself: the canvas is absolutely positioned,
    // so its pixel buffer can't feed back into layout (a resize loop otherwise grows it
    // without limit on phones). Sizes are capped as a second guard.
    const box = canvas.parentElement ?? canvas
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const nextW = Math.min(Math.round(box.clientWidth), MAX_SIDE)
      const nextH = Math.min(Math.round(box.clientHeight), MAX_SIDE)
      if (nextW === w && nextH === h) return
      w = nextW
      h = nextH
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(t / 1618 + s.tw)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = s.cyan ? `rgba(0,240,255,${s.a * twinkle})` : `rgba(255,255,255,${s.a * twinkle * 0.8})`
        ctx.shadowColor = 'rgba(0,240,255,0.8)'
        ctx.shadowBlur = s.r * 4
        ctx.fill()
      }
    }

    const step = (t: number) => {
      for (const s of stars) {
        s.x += s.vx
        s.y += s.vy
        if (s.y < -4) {
          s.y = h + 4
          s.x = Math.random() * w
        }
        if (s.x < -4) s.x = w + 4
        if (s.x > w + 4) s.x = -4
      }
      draw(t)
      raf = requestAnimationFrame(step)
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const start = () => {
      if (raf || motionQuery.matches || document.hidden || !onScreen) return
      raf = requestAnimationFrame(step)
    }
    const sync = () => {
      stop()
      if (motionQuery.matches || document.hidden || !onScreen) draw(0)
      else start()
    }

    resize()
    sync()

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })
    io.observe(canvas)
    const ro = new ResizeObserver(() => {
      resize()
      if (!raf) draw(0)
    })
    ro.observe(box)
    document.addEventListener('visibilitychange', sync)
    motionQuery.addEventListener('change', sync)

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', sync)
      motionQuery.removeEventListener('change', sync)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 top-0 h-full w-full ${className}`}
    />
  )
}
