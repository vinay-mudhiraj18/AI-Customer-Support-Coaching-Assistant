import { getScoreGrade, getScoreColor, formatScore } from '@/utils/formatters'
import { cn } from '@/utils/helpers'

export default function ScoreCard({ label, score, icon, description }) {
  const grade = getScoreGrade(score)
  const colorClass = getScoreColor(score)

  return (
    <div className="glass-card p-4 text-center space-y-2">
      <div className="text-xl">{icon}</div>
      <div className={cn('text-3xl font-bold', colorClass)}>{grade}</div>
      <div className={cn('text-lg font-semibold', colorClass)}>{formatScore(score)}</div>
      <div className="text-xs font-medium text-slate-300">{label}</div>
      {description && <p className="text-xs text-slate-500">{description}</p>}
      <div className="h-1 bg-slate-700 rounded-full overflow-hidden mt-2">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-700',
            score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
          )}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  )
}
