import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ProgressBar from '@/components/ui/ProgressBar'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { capitalize } from '@/utils/formatters'

const urgencyVariant = { low: 'green', medium: 'yellow', high: 'red', critical: 'red' }
const sentimentVariant = { positive: 'green', neutral: 'gray', negative: 'red' }
const trendIcons = { improving: '↗', stable: '→', declining: '↘' }

export default function IntentCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <Card>
      <CardHeader><CardTitle icon="🎯">Intent & Sentiment</CardTitle></CardHeader>
      <p className="text-xs text-slate-500">Waiting for customer message...</p>
    </Card>
  )

  const frustrationColor =
    data.frustration_level >= 7 ? 'red' :
    data.frustration_level >= 4 ? 'orange' : 'green'

  return (
    <Card>
      <CardHeader>
        <CardTitle icon="🎯">Intent & Sentiment</CardTitle>
        <Badge variant={urgencyVariant[data.urgency] || 'gray'}>{data.urgency} urgency</Badge>
      </CardHeader>

      <div className="space-y-3">
        {/* Intent */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400">Intent</span>
          <span className="text-sm font-medium text-slate-200">{capitalize(data.intent)}</span>
        </div>
        {data.secondary_intent && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Secondary</span>
            <span className="text-xs text-slate-400">{capitalize(data.secondary_intent)}</span>
          </div>
        )}

        {/* Emotion */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400">Emotion</span>
          <span className="text-sm font-medium text-slate-200">{capitalize(data.emotion)}</span>
        </div>

        {/* Sentiment */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400">Sentiment</span>
          <div className="flex items-center gap-1.5">
            <Badge variant={sentimentVariant[data.sentiment_label] || 'gray'}>
              {data.sentiment_label}
            </Badge>
            <span className="text-xs text-slate-500">{trendIcons[data.sentiment_trend]}</span>
          </div>
        </div>

        {/* Frustration Level */}
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-xs text-slate-400">Frustration Level</span>
            <span className="text-xs font-medium text-slate-300">{data.frustration_level}/10</span>
          </div>
          <ProgressBar value={data.frustration_level} max={10} color={frustrationColor} />
        </div>

        {/* Key Phrases */}
        {data.key_phrases?.length > 0 && (
          <div>
            <span className="text-xs text-slate-400 block mb-1.5">Key Phrases</span>
            <div className="flex flex-wrap gap-1">
              {data.key_phrases.map((phrase, i) => (
                <span key={i} className="text-xs bg-surface-800 border border-slate-700 px-2 py-0.5 rounded-full text-slate-300">
                  "{phrase}"
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
