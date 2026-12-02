import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      // Ernest's "algorithm" (2026-12-02): Fibonacci spacing and a golden-ratio type scale.
      // Spacing steps are consecutive Fibonacci numbers in px: p-fib-21, gap-fib-34, mt-fib-55 ...
      spacing: {
        'fib-8': '8px',
        'fib-13': '13px',
        'fib-21': '21px',
        'fib-34': '34px',
        'fib-55': '55px',
        'fib-89': '89px',
        'fib-144': '144px',
      },
      // Type steps multiply by phi (1.618) from a 16px base: 16 -> 26 -> 42 -> 68 -> 110.
      // Line heights shrink as size grows so big headlines stay tight.
      fontSize: {
        'phi-0': ['16px', { lineHeight: '1.618' }],
        // Half step (16 x sqrt(phi) ~ 20px) for lead paragraphs, so body copy reads well on phones.
        'phi-half': ['20px', { lineHeight: '1.5' }],
        'phi-1': ['26px', { lineHeight: '1.236' }],
        'phi-2': ['42px', { lineHeight: '1.05' }],
        'phi-3': ['68px', { lineHeight: '1' }],
        'phi-4': ['110px', { lineHeight: '0.95' }],
      },
      gridTemplateColumns: {
        // Golden split: 61.8% text, 38.2% visual.
        golden: 'minmax(0,1.618fr) minmax(0,1fr)',
      },
      fontFamily: {
        // The etaiworld.ai look (2026-12-02): one heavy grotesque, no web-font download.
        sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        // Academy palette, matched to etaiworld.ai (2026-12-02).
        ea: {
          black: '#000000', // page
          card: '#111111', // cards, inputs
          raised: '#1A1A1A', // hover / nested surfaces
          line: 'rgba(255,255,255,0.14)', // hairlines and outlines
          body: '#C8C8C8', // body copy on black (AA: 12.6:1)
          muted: '#9A9A9A', // secondary copy on black (AA: 7.4:1)
          cyan: '#00F0FF', // the one accent: primary pills, focus, glows
          gold: '#C9A84C', // logo mark only, never a button
        },
        // ET AI Brand Colors
        cosmic: {
          navy: '#1B2A4A',
        },
        glow: {
          gold: '#C9A84C',
        },
        signal: {
          blue: '#1E6FBF',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      boxShadow: {
        glow: '0 0 40px rgba(0,240,255,0.25)',
        'glow-sm': '0 0 24px rgba(0,240,255,0.18)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'score-fill': {
          from: { strokeDashoffset: '283' },
          to: { strokeDashoffset: 'var(--target-offset)' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(245, 200, 66, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(245, 200, 66, 0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'score-fill': 'score-fill 1.2s ease-out forwards',
        'fade-in': 'fade-in 0.4s ease-out',
        'pulse-gold': 'pulse-gold 2s infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
export default config
