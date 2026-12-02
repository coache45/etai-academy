import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex min-h-[56px] w-full rounded-2xl border border-white/20 bg-ea-card px-5 py-3 text-base text-white file:border-0 file:bg-transparent file:text-base file:font-medium placeholder:text-white/40 focus-visible:border-ea-cyan focus-visible:outline-none focus-visible:shadow-glow-sm disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'

export { Input }
