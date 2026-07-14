import { cn } from '@/utils/helpers'

const variants = {
  primary:  'bg-purple text-surface-950 hover:bg-purple-light font-semibold',
  secondary:'bg-surface-800 hover:bg-edge text-ink-primary border border-edge',
  ghost:    'bg-transparent hover:bg-surface-800 text-ink-secondary hover:text-ink-primary',
  danger:   'bg-copper text-white hover:bg-copper-400 font-semibold',
  success:  'bg-emerald text-white hover:bg-emerald-400 font-semibold',
  outline:  'border border-edge hover:border-edge-light bg-transparent text-ink-secondary hover:text-ink-primary',
}

const sizes = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg',
  sm: 'px-3 py-2 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-[10px]',
  lg: 'px-6 py-3 text-base rounded-[10px]',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  disabled = false,
  icon,
  ...props
}) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-purple/50',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {loading && (
        <svg className="animate-spin w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {icon && !loading && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  )
}
