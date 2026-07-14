import { cn } from '@/utils/helpers'

/**
 * Base card — neutral surface
 */
export default function Card({ children, className, hover = false, ...props }) {
  return (
    <div
      {...props}
      className={cn(
        'card p-4',
        hover && 'hover:border-edge-light hover:shadow-card-hover transition-all duration-200 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * InsightCard — used in the coaching sidebar feed.
 * edge: 'purple' | 'green' | 'copper' | 'gold'
 */
export function InsightCard({ children, className, edge = 'purple', ...props }) {
  const edgeClass = {
    purple: 'insight-card-purple',
    gold:   'insight-card-purple',
    green:  'insight-card-green',
    copper: 'insight-card-copper',
  }[edge] || 'insight-card-purple'

  return (
    <div
      {...props}
      className={cn('insight-card p-4', edgeClass, className)}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className }) {
  return <div className={cn('mb-3 flex items-center justify-between', className)}>{children}</div>
}

export function CardTitle({ children, className, icon }) {
  return (
    <div className={cn('flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary', className)}>
      {icon && <span className="text-sm">{icon}</span>}
      {children}
    </div>
  )
}
