import { cn } from '@/utils/helpers'

const categoryColors = {
  faq:              'text-blue-400 bg-blue-500/10 border-blue-500/20',
  policy:           'text-purple-400 bg-purple-500/10 border-purple-500/20',
  troubleshooting:  'text-orange-400 bg-orange-500/10 border-orange-500/20',
  guide:            'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
}

export default function KnowledgeCard({ snippet }) {
  const pct = Math.round(snippet.relevance_score * 100)

  return (
    <div className="glass-card p-3 space-y-2 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <span className={cn(
          'text-xs px-2 py-0.5 rounded-full border font-medium',
          categoryColors[snippet.category] || 'text-slate-400 bg-slate-500/10 border-slate-500/20'
        )}>
          {snippet.category}
        </span>
        <div className="flex items-center gap-1.5">
          <div className="w-12 h-1 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs text-slate-400">{pct}%</span>
        </div>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">
        {snippet.content}
      </p>
      <p className="text-xs text-slate-600">{snippet.source}</p>
    </div>
  )
}
