import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import ProgressBar from '@/components/ui/ProgressBar'
import { SkeletonCard } from '@/components/ui/Skeleton'

const ratingVariant = { high: 'green', medium: 'yellow', low: 'red' }

export default function ToneFeedback({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <Card>
      <CardHeader><CardTitle icon="🎙️">Tone Feedback</CardTitle></CardHeader>
      <p className="text-xs text-slate-500">Send a message to get feedback</p>
    </Card>
  )

  const toneColor = data.tone_score >= 8 ? 'green' : data.tone_score >= 5 ? 'yellow' : 'red'

  return (
    <Card>
      <CardHeader>
        <CardTitle icon="🎙️">Tone Feedback</CardTitle>
        <span className="text-xs text-slate-400">{data.tone_score?.toFixed(1)}/10</span>
      </CardHeader>

      <div className="space-y-3">
        <ProgressBar value={data.tone_score} max={10} color={toneColor} />

        <p className="text-xs text-slate-300 leading-relaxed">{data.tone_feedback}</p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-xs text-slate-500 block mb-1">Empathy</span>
            <Badge variant={ratingVariant[data.empathy_rating] || 'gray'}>{data.empathy_rating}</Badge>
          </div>
          <div>
            <span className="text-xs text-slate-500 block mb-1">Professionalism</span>
            <Badge variant={ratingVariant[data.professionalism_rating] || 'gray'}>{data.professionalism_rating}</Badge>
          </div>
        </div>

        {data.grammar_issues?.length > 0 && (
          <div>
            <span className="text-xs text-slate-400 block mb-1">Grammar Notes</span>
            <ul className="space-y-0.5">
              {data.grammar_issues.map((issue, i) => (
                <li key={i} className="text-xs text-yellow-300">⚠ {issue}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  )
}
