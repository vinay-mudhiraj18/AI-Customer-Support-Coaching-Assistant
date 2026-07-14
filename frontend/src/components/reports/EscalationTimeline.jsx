export default function EscalationTimeline({ escalationOccurred, recommendations }) {
  return (
    <div className="glass-card p-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-4">⚡ Escalation Status</h3>
      <div className={`px-4 py-3 rounded-lg border mb-4 ${
        escalationOccurred
          ? 'bg-red-500/10 border-red-500/30 text-red-300'
          : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
      }`}>
        <p className="text-sm font-medium">
          {escalationOccurred ? '🔴 Escalation Occurred' : '✅ No Escalation'}
        </p>
        <p className="text-xs mt-0.5 opacity-80">
          {escalationOccurred
            ? 'This conversation was escalated during the session.'
            : 'The conversation was resolved without escalation.'}
        </p>
      </div>

      {recommendations?.length > 0 && (
        <div>
          <h4 className="text-xs text-slate-400 mb-2">Coaching Recommendations</h4>
          <ol className="space-y-2">
            {recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                <span className="text-brand-400 font-semibold shrink-0">{i + 1}.</span>
                <span className="leading-relaxed">{rec}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
