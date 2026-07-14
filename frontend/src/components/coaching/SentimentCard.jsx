import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import { SkeletonCard } from '@/components/ui/Skeleton'

const EMOJI = { positive: '😊', neutral: '😐', negative: '😟' }
const trendColor = { improving: 'text-emerald-400', stable: 'text-slate-400', declining: 'text-red-400' }
const trendLabel = { improving: 'Improving ↗', stable: 'Stable →', declining: 'Declining ↘' }

export default function SentimentCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <Card>
      <CardHeader><CardTitle icon="📊">Sentiment</CardTitle></CardHeader>
      <p className="text-xs text-slate-500">No data yet</p>
    </Card>
  )

  const score = data.sentiment_score ?? 0
  const pct = Math.round(((score + 1) / 2) * 100)
  const label = data.sentiment_label || 'neutral'

  return (
    <Card>
      <CardHeader>
        <CardTitle icon="📊">Sentiment</CardTitle>
        <span className={`text-xs font-medium ${trendColor[data.sentiment_trend]}`}>
          {trendLabel[data.sentiment_trend]}
        </span>
      </CardHeader>
      <div className="flex items-center gap-4">
        <span className="text-3xl">{EMOJI[label] || '😐'}</span>
        <div className="flex-1">
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-500">Negative</span>
            <span className="text-xs text-slate-500">Positive</span>
          </div>
          <div className="h-2 bg-gradient-to-r from-red-500 via-slate-600 to-emerald-500 rounded-full relative">
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg border-2 border-slate-800 transition-all duration-500"
              style={{ left: `calc(${pct}% - 6px)` }}
            />
          </div>
          <div className="text-center mt-1">
            <span className="text-xs text-slate-400">{score > 0 ? '+' : ''}{score.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
