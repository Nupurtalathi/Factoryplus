import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
  {
    variants: {
      variant: {
        operating: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
        idle: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
        fault: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
        teal: 'bg-teal-500/15 text-teal-300 ring-teal-500/30',
        neutral: 'bg-slate-800 text-slate-300 ring-slate-700',
        info: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean
}

export function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  const dotColor =
    variant === 'operating'
      ? 'bg-emerald-400'
      : variant === 'idle'
      ? 'bg-amber-400'
      : variant === 'fault'
      ? 'bg-rose-400'
      : variant === 'teal'
      ? 'bg-teal-400'
      : 'bg-slate-400'

  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColor)} />}
      {children}
    </span>
  )
}
