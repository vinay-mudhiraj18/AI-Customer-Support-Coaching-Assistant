import { useState } from 'react'
import { InsightCard, CardHeader, CardTitle } from '@/components/ui/Card'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { cn, copyToClipboard } from '@/utils/helpers'

function EmptyHint({ children }) {
  return <p className="text-xs text-ink-tertiary">{children}</p>
}

/* ------------------------------------------------------------------ */
/* 1. Intent & Sentiment Card                                         */
/* ------------------------------------------------------------------ */
function IntentSentimentCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <InsightCard edge="purple" className="p-4">
      <CardHeader><CardTitle>Intent & Sentiment</CardTitle></CardHeader>
      <EmptyHint>Waiting for the first message…</EmptyHint>
    </InsightCard>
  )

  const sentimentScore = data.sentiment_score ?? 0
  const sentimentLabel = data.sentiment_label || (sentimentScore > 0.2 ? 'Positive' : sentimentScore < -0.2 ? 'Negative' : 'Neutral')
  const sentimentColor = sentimentLabel.toLowerCase() === 'positive' ? '#4dab99' : sentimentLabel.toLowerCase() === 'negative' ? '#C97B4A' : '#8B8D96'
  const frustration = data.frustration_level ?? 0

  return (
    <InsightCard edge="purple" className="p-4 space-y-3">
      <CardHeader className="mb-0">
        <CardTitle>Intent & Sentiment</CardTitle>
      </CardHeader>

      {/* Intent */}
      <div>
        <p className="text-xs text-ink-secondary mb-1">Intent</p>
        <p className="text-sm font-semibold text-ink-primary leading-snug">
          {data.intent || '—'}
        </p>
        {data.secondary_intent && (
          <p className="text-xs text-ink-secondary mt-0.5">
            Also: {data.secondary_intent}
          </p>
        )}
      </div>

      {/* Sentiment */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-secondary">Sentiment</p>
        <span className="text-xs font-semibold capitalize" style={{ color: sentimentColor }}>
          {sentimentLabel}
        </span>
      </div>

      {/* Frustration bar */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs text-ink-secondary">Frustration</p>
          <span className="text-xs font-mono-num" style={{ color: '#8B8D96' }}>
            {frustration}/10
          </span>
        </div>
        <div className="h-1 rounded-full" style={{ background: '#262832' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${(frustration / 10) * 100}%`,
              background: frustration >= 7 ? '#C97B4A' : frustration >= 4 ? '#C9A34E' : '#4dab99',
            }}
          />
        </div>
      </div>

      {/* Emotion */}
      {data.emotion && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink-secondary">Emotion</p>
          <span className="text-xs text-ink-primary capitalize">{data.emotion}</span>
        </div>
      )}
    </InsightCard>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Structured Coaching Panel                                       */
/* ------------------------------------------------------------------ */
function SuggestedReplyCard({ data, loading, onUse }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(data.suggested_response)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) return <SkeletonCard />
  if (!data) return (
    <InsightCard edge="purple" className="p-4">
      <CardHeader><CardTitle>Suggested Response</CardTitle></CardHeader>
      <EmptyHint>Will appear after the first customer message.</EmptyHint>
    </InsightCard>
  )

  return (
    <InsightCard edge="purple" className="p-4 space-y-4">
      <CardHeader className="mb-0">
        <CardTitle>Suggested Response</CardTitle>
        <div className="flex gap-1.5">
          <button
            onClick={handleCopy}
            className="text-xs text-ink-secondary hover:text-ink-primary transition-colors px-2 py-1 rounded-lg hover:bg-surface-800"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </CardHeader>

      <div
        className="p-3 rounded-[8px] text-sm text-ink-primary leading-relaxed"
        style={{ background: '#0E0F13', border: '1px solid rgba(168,85,247,0.15)' }}
      >
        {data.suggested_response}
      </div>

      {onUse && (
        <button
          onClick={() => onUse(data.suggested_response)}
          className="w-full py-2 rounded-[8px] text-xs font-semibold transition-all"
          style={{ background: 'rgba(168,85,247,0.1)', color: '#A855F7', border: '1px solid rgba(168,85,247,0.2)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(168,85,247,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(168,85,247,0.1)'}
        >
          Use this reply
        </button>
      )}
    </InsightCard>
  )
}

/* ------------------------------------------------------------------ */
/* 2b. Coaching Feedback Panel                                        */
/* ------------------------------------------------------------------ */
function CoachingFeedbackCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <InsightCard edge="purple" className="p-4">
      <CardHeader><CardTitle>Coaching Feedback</CardTitle></CardHeader>
      <EmptyHint>Will appear after the first customer message.</EmptyHint>
    </InsightCard>
  )

  const empathyColor = data.empathy_rating === 'high' ? '#4dab99' : data.empathy_rating === 'medium' ? '#A855F7' : '#C97B4A'
  const profColor = data.professionalism_rating === 'high' ? '#4dab99' : data.professionalism_rating === 'medium' ? '#A855F7' : '#C97B4A'

  return (
    <InsightCard edge="purple" className="p-4 space-y-4">
      <CardHeader className="mb-0">
        <CardTitle>Coaching Feedback</CardTitle>
      </CardHeader>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider">Tone Feedback</p>
        <p className="text-xs text-ink-primary leading-relaxed">{data.tone_feedback || 'No previous feedback'}</p>
        
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="bg-[#181A21] rounded-[6px] p-1.5 text-center border border-[#262832]">
            <p className="text-[10px] text-ink-tertiary">Tone Score</p>
            <p className="text-xs font-bold text-ink-primary mt-0.5">{data.tone_score ?? '—'}/10</p>
          </div>
          <div className="bg-[#181A21] rounded-[6px] p-1.5 text-center border border-[#262832]">
            <p className="text-[10px] text-ink-tertiary">Empathy</p>
            <p className="text-xs font-bold capitalize mt-0.5" style={{ color: empathyColor }}>
              {data.empathy_rating || '—'}
            </p>
          </div>
          <div className="bg-[#181A21] rounded-[6px] p-1.5 text-center border border-[#262832]">
            <p className="text-[10px] text-ink-tertiary">Professional</p>
            <p className="text-xs font-bold capitalize mt-0.5" style={{ color: profColor }}>
              {data.professionalism_rating || '—'}
            </p>
          </div>
        </div>
      </div>

      {data.next_best_action && (
        <>
          <div className="w-full h-px" style={{ background: '#262832' }} />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider">Next Best Action</p>
            <div
              className="p-2.5 rounded-[8px] border flex gap-2 items-start"
              style={{ background: 'rgba(77,171,153,0.06)', borderColor: 'rgba(77,171,153,0.15)' }}
            >
              <span className="text-xs" style={{ color: '#4dab99' }}>🎯</span>
              <p className="text-xs text-ink-primary font-medium leading-relaxed">{data.next_best_action}</p>
            </div>
          </div>
        </>
      )}

      {data.communication_tips?.length > 0 && (
        <>
          <div className="w-full h-px" style={{ background: '#262832' }} />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider">Communication Tips</p>
            <ul className="space-y-1">
              {data.communication_tips.map((tip, i) => (
                <li key={i} className="text-xs text-ink-primary flex gap-2">
                  <span style={{ color: '#A855F7' }}>·</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </InsightCard>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Enhanced Knowledge (RAG) Panel                                  */
/* ------------------------------------------------------------------ */
function KnowledgeSnippetCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data?.snippets?.length) return (
    <InsightCard edge="green" className="p-4">
      <CardHeader><CardTitle>Knowledge Recommendations</CardTitle></CardHeader>
      <EmptyHint>Relevant articles will appear here.</EmptyHint>
    </InsightCard>
  )

  return (
    <InsightCard edge="green" className="p-4 space-y-3">
      <CardHeader className="mb-0">
        <CardTitle>Knowledge Recommendations</CardTitle>
        <span className="text-xs text-ink-secondary">{data.snippets.length} found</span>
      </CardHeader>

      {data.context_summary && (
        <p className="text-xs text-ink-secondary leading-relaxed bg-[#181A21] p-2 rounded-[6px] border border-[#262832]">
          {data.context_summary}
        </p>
      )}

      {/* List snippets */}
      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
        {data.snippets.map((snippet, idx) => (
          <div
            key={idx}
            className="p-3 rounded-[8px] space-y-2 border border-[#262832]"
            style={{ background: '#0E0F13' }}
          >
            {/* Title & score */}
            <div className="flex items-center justify-between border-b border-[#262832] pb-1.5">
              <span className="text-xs font-bold truncate pr-2 text-ink-primary" style={{ color: '#4dab99' }}>
                {snippet.document_title || snippet.source || 'Knowledge Article'}
              </span>
              <span className="text-[10px] text-ink-secondary font-mono-num shrink-0">
                {Math.round((snippet.relevance_score ?? 0) * 100)}% match
              </span>
            </div>

            {/* Why Retrieved */}
            {snippet.retrieval_reason && (
              <div>
                <p className="text-[10px] text-ink-tertiary uppercase tracking-wider">Why retrieved</p>
                <p className="text-xs text-ink-secondary leading-relaxed">{snippet.retrieval_reason}</p>
              </div>
            )}

            {/* Content summary highlight */}
            {snippet.relevant_section_summary && (
              <div>
                <p className="text-[10px] text-ink-tertiary uppercase tracking-wider">Key Section Used</p>
                <p className="text-xs text-ink-primary font-medium leading-relaxed italic bg-emerald-950/20 px-1.5 py-1 rounded">
                  {snippet.relevant_section_summary}
                </p>
              </div>
            )}

            {/* Content snippet */}
            <div>
              <p className="text-[10px] text-ink-tertiary uppercase tracking-wider">Snippet Content</p>
              <p className="text-xs text-ink-secondary leading-relaxed line-clamp-3 hover:line-clamp-none transition-all duration-300">
                {snippet.content}
              </p>
            </div>
          </div>
        ))}
      </div>
    </InsightCard>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Escalation Risk Panel                                           */
/* ------------------------------------------------------------------ */
function EscalationCard({ data, loading }) {
  if (loading) return <SkeletonCard />
  if (!data) return (
    <InsightCard edge="green" className="p-4">
      <CardHeader><CardTitle>Escalation Risk</CardTitle></CardHeader>
      <EmptyHint>Risk analysis will appear here.</EmptyHint>
    </InsightCard>
  )

  const risk = data.escalation_risk ?? 0
  const level = data.risk_level || 'low'
  const riskPct = Math.round(risk * 100)
  const isHigh = level === 'high' || level === 'critical'
  const edge = isHigh ? 'copper' : 'green'

  const barColor = level === 'low' ? '#4dab99'
    : level === 'medium' ? '#A855F7'
    : '#C97B4A'

  const actionLabels = {
    continue: 'Continue session',
    monitor: 'Monitor closely',
    escalate: 'Escalate to manager',
    transfer_to_manager: 'Transfer to manager',
  }

  const levelLabel = { low: 'Low Risk', medium: 'Medium Risk', high: 'High Risk', critical: 'Critical' }[level] || level

  return (
    <InsightCard edge={edge} className="p-4 space-y-3">
      <CardHeader className="mb-0">
        <CardTitle>Escalation Risk</CardTitle>
        <span
          className="text-xs font-bold"
          style={{ color: barColor }}
        >
          {levelLabel}
        </span>
      </CardHeader>

      {/* Bar */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-ink-secondary">Risk score</span>
          <span className="text-xs font-mono-num font-semibold" style={{ color: barColor }}>{riskPct}%</span>
        </div>
        <div className="h-1 rounded-full" style={{ background: '#262832' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${riskPct}%`, background: barColor }}
          />
        </div>
      </div>

      {/* Recommended Action */}
      {data.recommended_action && (
        <div className="space-y-0.5">
          <p className="text-[10px] text-ink-tertiary uppercase tracking-wider">Recommended Action</p>
          <span
            className="inline-block text-xs font-semibold px-2 py-0.5 rounded capitalize"
            style={{
              background: barColor + '12',
              color: barColor,
              border: `1px solid ${barColor}25`
            }}
          >
            {actionLabels[data.recommended_action] || data.recommended_action.replace(/_/g, ' ')}
          </span>
        </div>
      )}

      {/* Reasoning */}
      {data.reasons?.length > 0 && (
        <div className="space-y-1">
          <p className="text-[10px] text-ink-tertiary uppercase tracking-wider">Risk Reasoning</p>
          <ul className="space-y-1">
            {data.reasons.map((r, i) => (
              <li key={i} className="text-xs text-ink-secondary flex gap-2">
                <span style={{ color: barColor }}>·</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </InsightCard>
  )
}

/* ------------------------------------------------------------------ */
/* Main Panel Component                                               */
/* ------------------------------------------------------------------ */
export default function CoachPanel({ intentData, knowledgeResults, coachingData, escalationData, loading, onUseResponse }) {
  return (
    <div className="flex flex-col h-full min-h-0 border-l border-edge overflow-hidden" style={{ background: '#0E0F13' }}>
      {/* Header */}
      <div
        className="px-5 py-3 border-b border-edge shrink-0"
        style={{ background: '#181A21' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#A855F7' }} />
          <p className="text-sm font-semibold text-ink-primary">AI Coach</p>
          <p className="text-xs text-ink-secondary">live guidance</p>
        </div>
      </div>

      {/* Scrollable feed */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 scroll-smooth">
        <IntentSentimentCard    data={intentData}       loading={loading} />
        <SuggestedReplyCard     data={coachingData}     loading={loading} onUse={onUseResponse} />
        <KnowledgeSnippetCard   data={knowledgeResults} loading={loading} />
        <CoachingFeedbackCard   data={coachingData}     loading={loading} />
        <EscalationCard         data={escalationData}   loading={loading} />
      </div>
    </div>
  )
}
