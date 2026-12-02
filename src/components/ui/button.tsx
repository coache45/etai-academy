import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * Academy buttons, matched to etaiworld.ai (2026-12-02):
 * - primary (default): cyan pill, black text — one per screen where possible.
 * - outline: white outline pill on black — the secondary action.
 * Every size is at least 48px tall with 16px+ text (Ernest: "clickable buttons
 * should always be bigger"). `gold` is kept as an alias of primary so older
 * call sites keep working; gold is a logo accent only, never a button colour.
 */
const primary =
  'bg-ea-cyan text-black hover:bg-[#66F6FF] active:bg-[#00D4E0] shadow-[0_0_0_0_rgba(0,240,255,0)] hover:shadow-glow-sm'
const outline = 'border-2 border-white bg-transparent text-white hover:bg-white hover:text-black'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold tracking-[-0.01em] transition-[background-color,color,box-shadow,border-color] duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-ea-cyan disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: primary,
        primary,
        gold: primary,
        outline,
        secondary: 'bg-ea-raised text-white hover:bg-[#262626] border border-white/10',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        ghost: 'text-white hover:bg-white/10',
        link: 'text-ea-cyan underline decoration-2 underline-offset-4 hover:text-white',
      },
      size: {
        default: 'min-h-[48px] px-7 py-3 text-base',
        sm: 'min-h-[48px] px-5 py-2.5 text-base',
        lg: 'min-h-[56px] px-9 py-3.5 text-lg',
        icon: 'h-12 w-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
