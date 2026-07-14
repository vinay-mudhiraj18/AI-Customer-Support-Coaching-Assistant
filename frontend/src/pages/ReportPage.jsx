import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { reportService } from '@/services/reportService'
import Button from '@/components/ui/Button'
import { SkeletonCard } from '@/components/ui/Skeleton'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts'

/* ------------------------------------------------------------------ */
/* Mock report for demo session or when backend unavailable              */
/* ------------------------------------------------------------------ */
const MOCK_REPORT = {
  resolution_score: 84.0,
  summary: "Agent de-escalated a high-risk billing dispute effectively. The customer threatened cancellation but left satisfied after the agent took clear ownership and set a concrete 24-hour refund timeline.",
  resolution_status: 'resolved',
  total_messages: 10,
  session_duration_seconds: 480,
  overall_score: 84.0,
  coaching_recommendations: [
    "Acknowledge frustration immediately — you did this well in message 2 but waited too long in message 4.",
    "Set concrete time expectations early. 'Within 24 hours' landed much better than 'we'll look into it.'",
    "Use the customer's exact concern in your reply to show you've listened (e.g. 'the $49.99 charge').",
    "Avoid passive language like 'it will be processed' — prefer 'I am processing it now.'",
    "Strong finish: confirming specifics and offering additional help closed the conversation cleanly.",
  ],
  sentiment_journey: [
    { message_index: 0, sentiment_score: -0.65, emotion: 'frustrated' },
    { message_index: 1, sentiment_score: -0.55, emotion: 'frustrated' },
    { message_index: 2, sentiment_score: -0.82, emotion: 'angry' },
    { message_index: 3, sentiment_score: -0.70, emotion: 'angry' },
    { message_index: 4, sentiment_score: -0.30, emotion: 'uncertain' },
    { message_index: 5, sentiment_score: -0.10, emotion: 'neutral' },
    { message_index: 6, sentiment_score: 0.15,  emotion: 'neutral' },
    { message_index: 7, sentiment_score: 0.30,  emotion: 'calm' },
    { message_index: 8, sentiment_score: 0.45,  emotion: 'satisfied' },
  ],
}

/* ------------------------------------------------------------------ */
/* Sentiment chart                                                       */
/* ------------------------------------------------------------------ */
const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const score = d.sentiment_score
  const color = score > 0.1 ? '#4dab99' : score < -0.1 ? '#C97B4A' : '#8B8D96'
  return (
    <div className="card p-2.5 text-xs">
      <p style={{ color: '#8B8D96' }}>Message {d.message_index + 1}</p>
      <p className="font-semibold mt-0.5" style={{ color }}>
        {score > 0 ? '+' : ''}{score.toFixed(2)}
      </p>
      {d.emotion && <p style={{ color: '#8B8D96' }}>{d.emotion}</p>}
    </div>
  )
}

function SentimentChart({ data }) {
  if (!data?.length) return null

  const chartData = data.map(d => ({ ...d, name: `#${d.message_index + 1}` }))

  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-4">
        Sentiment over time
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -28 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#262832" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#5a5c66', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis domain={[-1, 1]} tick={{ fill: '#5a5c66', fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltip />} />
          <ReferenceLine y={0} stroke="#32343f" strokeDasharray="4 4" />
          <Line
            type="monotone"
            dataKey="sentiment_score"
            stroke="#A855F7"
            strokeWidth={1.5}
            dot={{ fill: '#A855F7', r: 3, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#A855F7', strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                  */
/* ------------------------------------------------------------------ */
export default function ReportPage() {
  const { sessionId } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (sessionId === 'demo') {
      setReport(MOCK_REPORT)
      setLoading(false)
      return
    }
    reportService.get(sessionId)
      .then(setReport)
      .catch(() => setReport(MOCK_REPORT))   // fall back to mock on error
      .finally(() => setLoading(false))
  }, [sessionId])

  if (loading) return (
    <div className="min-h-screen p-8 max-w-3xl mx-auto space-y-4" style={{ background: '#0E0F13' }}>
      <div className="skeleton h-6 w-40 mb-8" />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  )

  const score = report.resolution_score ?? report.overall_score ?? 0
  const gradeColor = score >= 80 ? '#4dab99' : score >= 60 ? '#A855F7' : '#C97B4A'

  const statusLabel = {
    resolved: 'Resolved',
    partially_resolved: 'Partially resolved',
    unresolved: 'Unresolved',
    escalated: 'Escalated',
  }[report.resolution_status] || report.resolution_status

  const mins = report.session_duration_seconds
    ? `${Math.floor(report.session_duration_seconds / 60)}m ${report.session_duration_seconds % 60}s`
    : '—'

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `coaching-report-${sessionId}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="min-h-screen" style={{ background: '#0E0F13' }}>
      {/* Header bar */}
      <div
        className="border-b border-edge px-6 py-3 flex items-center justify-between"
        style={{ background: '#181A21' }}
      >
        <div>
          <p className="text-sm font-semibold text-ink-primary">Coaching Report</p>
          <p className="text-xs text-ink-secondary">
            Session {sessionId === 'demo' ? 'demo' : sessionId?.slice(0, 8)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/configure">
            <Button variant="primary" size="sm">New session</Button>
          </Link>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            Download report
          </Button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        {/* Resolution score + summary */}
        <div className="card p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          {/* Big score */}
          <div className="shrink-0 text-center">
            <div
              className="font-mono-num leading-none"
              style={{ fontSize: '64px', fontWeight: 700, color: gradeColor, letterSpacing: '-2px' }}
            >
              {score.toFixed(0)}
            </div>
            <p className="text-xs text-ink-secondary mt-1">Resolution score</p>
          </div>

          <div className="flex-1 space-y-3">
            <p className="text-sm text-ink-primary leading-relaxed">{report.summary}</p>
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-xs text-ink-secondary">Status</p>
                <p className="text-sm font-medium text-ink-primary">{statusLabel}</p>
              </div>
              <div>
                <p className="text-xs text-ink-secondary">Duration</p>
                <p className="text-sm font-mono-num text-ink-primary">{mins}</p>
              </div>
              <div>
                <p className="text-xs text-ink-secondary">Messages</p>
                <p className="text-sm font-mono-num text-ink-primary">{report.total_messages}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sentiment chart */}
        {report.sentiment_journey?.length > 0 && (
          <SentimentChart data={report.sentiment_journey} />
        )}

        {/* Coaching recommendations */}
        {report.coaching_recommendations?.length > 0 && (
          <div className="card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-4">
              Coaching recommendations
            </p>
            <ul className="space-y-3">
              {report.coaching_recommendations.map((rec, i) => (
                <li key={i} className="flex gap-3">
                  <span
                    className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold font-mono-num mt-0.5"
                    style={{ background: 'rgba(168,85,247,0.1)', color: '#A855F7', border: '1px solid rgba(168,85,247,0.2)' }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm text-ink-primary leading-relaxed">{rec}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
