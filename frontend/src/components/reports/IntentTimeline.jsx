export default function IntentTimeline({ data }) {
  if (!data?.length) return null

  const colors = ['bg-brand-500', 'bg-purple-500', 'bg-orange-500', 'bg-emerald-500', 'bg-yellow-500']

  return (
    <div className="glass-card p-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-4">🎯 Intent Timeline</h3>
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-700" />
        <div className="space-y-3">
          {data.map((point, i) => (
            <div key={i} className="flex items-start gap-4 pl-8 relative">
              <div className={`absolute left-3 top-1.5 w-2.5 h-2.5 rounded-full ${colors[i % colors.length]} shrink-0`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-slate-200 capitalize">
                    {point.intent?.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-slate-500">· msg {point.message_index + 1}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
