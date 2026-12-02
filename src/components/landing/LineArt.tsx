import type { ReactNode } from 'react'

/**
 * Cyan line art for the Academy home (2026-12-02), drawn inline so it costs no
 * requests and no JavaScript. One stroke style everywhere: 1.5px, round caps,
 * cyan on near-black, soft glow (see .ea-lineart in globals.css).
 * Scene viewBox is 144 x 89: two consecutive Fibonacci numbers, so every
 * illustration sits in a golden rectangle.
 */

function Scene({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      viewBox="0 0 144 89"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
      className="ea-lineart h-auto w-full text-ea-cyan"
    >
      {children}
    </svg>
  )
}

/** A laptop showing a little shopfront, a mug of coffee, and sales going up. */
export function BusinessArt() {
  return (
    <Scene label="A laptop showing a small online shop, next to a coffee mug and a rising sales line">
      {/* laptop */}
      <rect x="40" y="14" width="64" height="42" rx="3" />
      <path d="M32 60h80l-5 7H37z" />
      <path d="M66 63.5h12" />
      {/* shop on screen: awning, door, window */}
      <path d="M46 21h52v6.5c-2.2 3.4-6.5 3.4-8.7 0-2.2 3.4-6.5 3.4-8.7 0-2.2 3.4-6.5 3.4-8.7 0-2.2 3.4-6.5 3.4-8.7 0-2.2 3.4-6.5 3.4-8.7 0-2.2 3.4-6.5 3.4-8.5 0z" />
      <rect x="52" y="35" width="13" height="16" rx="1" />
      <rect x="71" y="35" width="21" height="10" rx="1" fill="currentColor" fillOpacity="0.12" />
      {/* mug */}
      <path d="M10 52h15v12a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4z" />
      <path d="M25 55h3a3.5 3.5 0 0 1 0 7h-3" />
      <path d="M14.5 46c-1.6-2.2 1.6-3.8 0-6M20 46c-1.6-2.2 1.6-3.8 0-6" opacity="0.7" />
      {/* sales line */}
      <path d="M116 58l7-8 6 4 9-14" />
      <path d="M132.5 40h5.5v5.5" />
      <path d="M121 20v6M118 23h6" opacity="0.7" />
    </Scene>
  )
}

/** A friendly robot waving, with letter blocks and a star. */
export function KidsArt() {
  return (
    <Scene label="A friendly robot waving, next to toy letter blocks and a star">
      {/* robot */}
      <path d="M72 16V10" />
      <circle cx="72" cy="7.5" r="2.5" fill="currentColor" fillOpacity="0.3" />
      <rect x="54" y="16" width="36" height="26" rx="8" />
      <circle cx="65" cy="28" r="2.6" fill="currentColor" />
      <circle cx="79" cy="28" r="2.6" fill="currentColor" />
      <path d="M66 34.5c3.6 3 8.4 3 12 0" />
      <rect x="58" y="46" width="28" height="22" rx="5" />
      <path d="M72 61.5l-4.2-4.2a2.5 2.5 0 0 1 4.2-2.6 2.5 2.5 0 0 1 4.2 2.6z" fill="currentColor" fillOpacity="0.25" />
      <path d="M58 52l-10-9" />
      <circle cx="46" cy="41" r="2.6" />
      <path d="M86 52l9 7" />
      <circle cx="97" cy="60.5" r="2.6" />
      <path d="M66 68v8h-4M78 68v8h4" />
      {/* letter blocks */}
      <rect x="14" y="62" width="15" height="15" rx="2" />
      <path d="M18 73l3.5-7.5 3.5 7.5M19.3 70.5h4.4" />
      <rect x="22" y="47" width="15" height="15" rx="2" fill="currentColor" fillOpacity="0.1" />
      <path d="M27 51.5v6.5h2.6a1.7 1.7 0 0 0 0-3.4H27h2.2a1.6 1.6 0 0 0 0-3.1z" />
      {/* star and sparkles */}
      <path d="M119 20l2.5 6.6 7 .3-5.5 4.4 1.9 6.8-5.9-3.9-5.9 3.9 1.9-6.8-5.5-4.4 7-.3z" />
      <path d="M128 52v5M125.5 54.5h5M110 62v4M108 64h4" opacity="0.7" />
    </Scene>
  )
}

/** A gear, a hard hat, and an arrow climbing: skills going up at work. */
export function WorkArt() {
  return (
    <Scene label="A machine gear and a hard hat, with an arrow climbing upward">
      <path d="M61.9 37.7L66.8 39.2L66.8 44.8L61.9 46.3L61.4 47.9L64.5 52L61.2 56.5L56.4 54.8L55 55.8L55.1 60.9L49.8 62.7L46.8 58.5L45.2 58.5L42.2 62.7L36.9 60.9L37 55.8L35.6 54.8L30.8 56.5L27.5 52L30.6 47.9L30.1 46.3L25.2 44.8L25.2 39.2L30.1 37.7L30.6 36.1L27.5 32L30.8 27.5L35.6 29.2L37 28.2L36.9 23.1L42.2 21.3L45.2 25.5L46.8 25.5L49.8 21.3L55.1 23.1L55 28.2L56.4 29.2L61.2 27.5L64.5 32L61.4 36.1Z" />
      <circle cx="46" cy="42" r="6.5" fill="currentColor" fillOpacity="0.12" />
      {/* hard hat */}
      <path d="M83 58a19 19 0 0 1 38 0" />
      <path d="M78 58h48a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2H78a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2z" />
      <path d="M97 39.6V50M107 39.6V50" />
      <path d="M97 39.6a19 19 0 0 1 10 0" />
      {/* climbing steps and arrow */}
      <path d="M14 80h24v-5h24v-5h24v-5" opacity="0.55" />
      <path d="M110 30l16-16" />
      <path d="M118 14h8v8" />
    </Scene>
  )
}

/** A circuit board: a chip, traces, a resistor and an LED glowing. */
export function ElectronicsArt() {
  return (
    <Scene label="A circuit board with a chip, copper traces, a resistor and a glowing LED">
      <rect x="18" y="12" width="108" height="68" rx="6" opacity="0.55" />
      {/* chip */}
      <rect x="58" y="32" width="28" height="28" rx="2.5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="63.5" cy="37.5" r="1.4" fill="currentColor" />
      <path d="M54 39h4M54 46h4M54 53h4M86 39h4M86 46h4M86 53h4M65 28v4M72 28v4M79 28v4M65 60v4M72 60v4M79 60v4" />
      {/* traces */}
      <path d="M54 39H42l-6-6" />
      <circle cx="34" cy="31" r="2.6" />
      <path d="M54 53H42l-6 6" />
      <circle cx="34" cy="61" r="2.6" />
      <path d="M72 64v6h18" />
      <circle cx="93" cy="70" r="2.6" />
      <path d="M90 46h14" />
      <path d="M79 28v-4h10" />
      {/* resistor */}
      <path d="M26 46h4l2-4 3 8 3-8 3 8 2-4h11" />
      {/* LED with rays */}
      <path d="M104 52V40a6 6 0 0 1 12 0v12z" fill="currentColor" fillOpacity="0.25" />
      <path d="M102 52h16M107 52v8M113 52v6" />
      <path d="M110 27v-5M119.5 31l3.5-3.5M100.5 31L97 27.5M122 39h4" opacity="0.8" />
    </Scene>
  )
}

/* ---- Small orbit icons (24 x 24, same 1.5px stroke) ---- */

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-full"
    >
      {children}
    </svg>
  )
}

export function BriefcaseIcon() {
  return (
    <Icon>
      <rect x="3" y="7.5" width="18" height="12.5" rx="2" />
      <path d="M8.5 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2M3 13h18M11 13v1.5h2V13" />
    </Icon>
  )
}

export function RobotIcon() {
  return (
    <Icon>
      <path d="M12 3.5V6" />
      <rect x="5" y="6" width="14" height="11" rx="3.5" />
      <circle cx="9.5" cy="11" r="1" fill="currentColor" />
      <circle cx="14.5" cy="11" r="1" fill="currentColor" />
      <path d="M9.5 14h5M8.5 17v3M15.5 17v3M2.5 11v2M21.5 11v2" />
    </Icon>
  )
}

export function GearIcon() {
  return (
    <Icon>
      <path d="M18.8 9.7L21.4 10.4L21.4 13.6L18.8 14.3L18.5 15.2L19.7 17.5L17.5 19.7L15.2 18.5L14.3 18.8L13.6 21.4L10.4 21.4L9.7 18.8L8.8 18.5L6.5 19.7L4.3 17.5L5.5 15.2L5.2 14.3L2.6 13.6L2.6 10.4L5.2 9.7L5.5 8.8L4.3 6.5L6.5 4.3L8.8 5.5L9.7 5.2L10.4 2.6L13.6 2.6L14.3 5.2L15.2 5.5L17.5 4.3L19.7 6.5L18.5 8.8Z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  )
}

export function ChipIcon() {
  return (
    <Icon>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.5" fill="currentColor" fillOpacity="0.3" />
      <path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
    </Icon>
  )
}
