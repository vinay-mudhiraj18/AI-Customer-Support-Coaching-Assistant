import Badge from '@/components/ui/Badge'
import { capitalize, formatDuration } from '@/utils/formatters'

const statusVariant = {
  resolved:            'green',
  partially_resolved:  'yellow',
  unresolved:          'red',
  escalated:           'red',
}

export default function SummaryCard({ report }) {
  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-base font-semibold text-slate-200 mb-1">Session Summary</h3>
          <p className="text-sm text-slate-400 leading-relaxed">{report.summary}</p>
        </div>
        <Badge variant={statusVariant[report.resolution_status] || 'gray'} className="shrink-0">
          {capitalize(report.resolution_status)}
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center border-t border-slate-800 pt-4">
        <div>
          <p className="text-2xl font-bold text-brand-400">{report.total_messages}</p>
          <p className="text-xs text-slate-500">Messages</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-200">
            {formatDuration(report.session_duration_seconds)}
          </p>
          <p className="text-xs text-slate-500">Duration</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-200">
            {report.overall_score?.toFixed(1) || '—'}
          </p>
          <p className="text-xs text-slate-500">Overall Score</p>
        </div>
      </div>

      {report.key_issues?.length > 0 && (
        <div className="border-t border-slate-800 pt-4">
          <h4 className="text-xs text-slate-400 mb-2">Key Issues</h4>
          <div className="flex flex-wrap gap-1.5">
            {report.key_issues.map((issue, i) => (
              <span key={i} className="text-xs bg-surface-850 border border-slate-700 px-2.5 py-1 rounded-full text-slate-300">
                {issue}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
