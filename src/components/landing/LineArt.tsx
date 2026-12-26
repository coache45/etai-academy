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

/** Two people at a kitchen table with a tablet between them, and a heart above. */
export function CouplesArt() {
  return (
    <Scene label="Two people at a table with a tablet between them and a heart above">
      <circle cx="40" cy="30" r="9" />
      <path d="M22 64v-6a14 14 0 0 1 14-14h8a14 14 0 0 1 13 9" />
      <circle cx="104" cy="30" r="9" />
      <path d="M122 64v-6a14 14 0 0 0-14-14h-8a14 14 0 0 0-13 9" />
      {/* table */}
      <path d="M12 66h120M24 66v14M120 66v14" />
      {/* tablet */}
      <rect x="59" y="46" width="26" height="18" rx="2" fill="currentColor" fillOpacity="0.12" />
      <path d="M64 52h16M64 57h10" opacity="0.7" />
      {/* heart */}
      <path d="M72 31l-8.6-8.6a5.2 5.2 0 0 1 8.6-5.4 5.2 5.2 0 0 1 8.6 5.4z" fill="currentColor" fillOpacity="0.25" />
    </Scene>
  )
}

/** A phone with everyday jobs around it: mail, a photo, a lock and a checklist. */
export function EverydayArt() {
  return (
    <Scene label="A phone surrounded by an envelope, a photo, a padlock and a checklist">
      {/* phone */}
      <rect x="56" y="8" width="32" height="70" rx="5" />
      <path d="M68 13h8M67 73h10" opacity="0.7" />
      <path d="M72 30l2.6 7.4L82 40l-7.4 2.6L72 50l-2.6-7.4L62 40l7.4-2.6z" fill="currentColor" fillOpacity="0.25" />
      <path d="M63 59h18" opacity="0.7" />
      {/* mail */}
      <rect x="12" y="14" width="30" height="20" rx="2" />
      <path d="M13 16l14 10 14-10" />
      {/* photo */}
      <rect x="102" y="14" width="30" height="22" rx="2" />
      <circle cx="110" cy="21" r="2.4" />
      <path d="M103 34l9-7 6 4 6-7 7 8" />
      {/* padlock */}
      <rect x="17" y="58" width="20" height="16" rx="2.5" fill="currentColor" fillOpacity="0.12" />
      <path d="M21 58v-4a6 6 0 0 1 12 0v4M27 64.5v3.5" />
      {/* checklist */}
      <path d="M104 55l2.5 2.5 4.5-5M104 65l2.5 2.5 4.5-5M116 56h15M116 66h12" />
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

export function HeartIcon() {
  return (
    <Icon>
      <path d="M12 20l-7.6-7.6a4.8 4.8 0 0 1 7.6-5.8 4.8 4.8 0 0 1 7.6 5.8z" fill="currentColor" fillOpacity="0.2" />
    </Icon>
  )
}

export function PhoneIcon() {
  return (
    <Icon>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </Icon>
  )
}
