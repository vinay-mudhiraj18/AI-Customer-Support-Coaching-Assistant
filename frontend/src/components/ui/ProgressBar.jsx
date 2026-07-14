import { cn } from '@/utils/helpers'

const colorMap = {
  brand:  '#A855F7',
  purple: '#A855F7',
  gold:   '#A855F7',
  green:  '#4dab99',
  copper: '#C97B4A',
  red:    '#C97B4A',
  yellow: '#A855F7',
  orange: '#C97B4A',
  gray:   '#8B8D96',
}

export default function ProgressBar({ value = 0, max = 10, className, color = 'purple', showLabel = false, label }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const barColor = colorMap[color] || colorMap.purple

  return (
    <div className={cn('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex justify-between mb-1">
          {label && <span className="text-xs text-ink-secondary">{label}</span>}
          {showLabel && <span className="text-xs text-ink-secondary">{value}/{max}</span>}
        </div>
      )}
      <div className="h-1 rounded-full" style={{ background: '#262832' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>
    </div>
  )
}
