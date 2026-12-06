import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-teal-600 text-white shadow-sm hover:bg-teal-500 active:scale-[0.99]',
        navy: 'bg-slate-800 text-slate-100 border border-slate-700 shadow-sm hover:bg-slate-700',
        outline:
          'border border-slate-700 bg-slate-900/80 text-slate-200 hover:bg-slate-800 hover:text-white',
        ghost: 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
        destructive: 'bg-rose-600 text-white shadow-sm hover:bg-rose-500',
        amber: 'bg-amber-500 text-slate-950 font-semibold shadow-sm hover:bg-amber-400',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-xl px-6 text-base',
        icon: 'h-9 w-9',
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
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  )
)
Button.displayName = 'Button'
