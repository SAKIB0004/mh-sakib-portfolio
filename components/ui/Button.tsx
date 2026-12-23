import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary'

const base =
  'group inline-flex items-center justify-center gap-2 rounded-[4px] px-6 py-3.5 font-display text-[0.95rem] font-semibold tracking-tight transition-colors duration-200 min-h-[48px]'

const variants: Record<Variant, string> = {
  primary: 'bg-signal text-white hover:bg-bone',
  secondary: 'border border-line bg-ink-raised text-bone hover:border-bone',
}

export function buttonClasses(variant: Variant = 'primary', className?: string) {
  return cn(base, variants[variant], className)
}
