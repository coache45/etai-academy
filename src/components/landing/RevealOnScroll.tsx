'use client'

import { useEffect } from 'react'

/**
 * Fades every [data-reveal] element up 13px the first time it scrolls into view
 * (2026-12-02). One IntersectionObserver for the whole page, no animation library.
 * Nothing is hidden until this runs, so the page reads fine without JavaScript,
 * and under prefers-reduced-motion it never hides anything at all.
 * Elements already on screen at load are marked visible before hiding kicks in,
 * so there is no flash and no layout shift (only opacity and transform change).
 */
export default function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    const root = document.documentElement
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    const vh = window.innerHeight

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-revealed')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )

    for (const el of items) {
      const r = el.getBoundingClientRect()
      if (r.top < vh && r.bottom > 0) el.classList.add('is-revealed')
      else io.observe(el)
    }
    root.setAttribute('data-reveal-ready', '')

    return () => {
      io.disconnect()
      root.removeAttribute('data-reveal-ready')
    }
  }, [])

  return null
}
