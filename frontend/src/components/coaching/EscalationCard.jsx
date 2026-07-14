import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ProgressBar from '@/components/ui/ProgressBar'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { ESCALATION_LEVELS } from '@/utils/constants'

const riskColors = {
  low:      'green',
  medium:   'yellow',
  high:     'orange',
  critical: 'red',
}

const actionLabels = {
  continue:            '✅ Continue normally',
  monitor:             '👀 Monitor closely',
  escalate:            '⚠️ Escalate now',
  transfer_to_manager: '🔴 Transfer to manager',
}

export default function EscalationCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <Card>
      <CardHeader><CardTitle icon="⚡">Escalation Risk</CardTitle></CardHeader>
      <p className="text-xs text-slate-500">No data yet</p>
    </Card>
  )

  const level = data.risk_level || 'low'
  const riskPct = Math.round(data.escalation_risk * 100)
  const levelConfig = ESCALATION_LEVELS[level]

  return (
    <Card className={level === 'critical' ? 'border-red-500/50 shadow-glow-red' : ''}>
      <CardHeader>
        <CardTitle icon="⚡">Escalation Risk</CardTitle>
        <Badge variant={riskColors[level] || 'gray'}>{levelConfig?.label}</Badge>
      </CardHeader>

      <div className="space-y-3">
        {/* Risk Meter */}
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-400">Risk Level</span>
            <span className="text-sm font-bold text-slate-200">{riskPct}%</span>
          </div>
          <ProgressBar value={riskPct} max={100} color={riskColors[level] || 'green'} />
        </div>

        {/* Recommended Action */}
        <div className="bg-surface-850 rounded-lg px-3 py-2 border border-slate-700/50">
          <span className="text-xs text-slate-400 block mb-0.5">Recommended Action</span>
          <span className="text-sm font-medium text-slate-200">
            {actionLabels[data.recommended_action] || data.recommended_action}
          </span>
        </div>

        {/* Reasons */}
        {data.reasons?.length > 0 && (
          <div>
            <span className="text-xs text-slate-400 block mb-1.5">Risk Triggers</span>
            <ul className="space-y-1">
              {data.reasons.slice(0, 3).map((r, i) => (
                <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                  <span className="text-red-400 mt-0.5">•</span> {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Time estimate */}
        {data.time_to_escalation_estimate && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Time to escalation</span>
            <span className="text-xs text-orange-400">{data.time_to_escalation_estimate}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
