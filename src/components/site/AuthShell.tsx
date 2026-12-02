import type { ReactNode } from 'react'

/**
 * Centered card on black for sign-in, sign-up and onboarding (2026-12-02).
 * Presentation only: every auth call stays in the page that uses it.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  wide = false,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <main className="flex justify-center px-5 pb-8 pt-14 sm:pt-20">
      <div className={`w-full ${wide ? 'max-w-xl' : 'max-w-md'}`}>
        <h1 className="ea-display text-center text-4xl text-white sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 text-center text-lg text-ea-body">{subtitle}</p>}
        <div className="mt-10 rounded-[2rem] border border-white/10 bg-ea-card p-6 shadow-glow sm:p-9">{children}</div>
      </div>
    </main>
  )
}

/** "Continue with Google": first and largest on every auth screen (most accounts use Google). */
export function GoogleButton({ onClick, label = 'Continue with Google' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[64px] w-full items-center justify-center gap-3 rounded-full bg-white px-8 text-lg font-bold text-black transition-[background-color,box-shadow] hover:bg-[#EDEDED] hover:shadow-glow-sm"
    >
      <svg className="h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
      {label}
    </button>
  )
}

export function OrDivider({ label }: { label: string }) {
  return (
    <div className="relative my-8">
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <span className="w-full border-t border-white/15" />
      </div>
      <p className="relative mx-auto w-fit bg-ea-card px-4 text-base text-ea-muted">{label}</p>
    </div>
  )
}
