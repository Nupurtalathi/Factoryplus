import { cn } from '@/utils/cn'

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  displayValue: string
  onChange: (value: number) => void
  className?: string
}

export function Slider({ label, value, min, max, step = 1, displayValue, onChange, className }: SliderProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="font-semibold tabular-nums text-teal-400">{displayValue}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-teal-500"
      />
    </div>
  )
}
