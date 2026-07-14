import { useState } from 'react'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { copyToClipboard } from '@/utils/helpers'
import toast from 'react-hot-toast'

export default function SuggestedResponse({ data, loading, onUse }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(data.suggested_response)
    if (success) {
      setCopied(true)
      toast.success('Response copied!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) return <SkeletonCard />
  if (!data) return (
    <Card>
      <CardHeader><CardTitle icon="💡">Suggested Response</CardTitle></CardHeader>
      <p className="text-xs text-slate-500">Waiting for customer message...</p>
    </Card>
  )

  return (
    <Card className="border-brand-500/30">
      <CardHeader>
        <CardTitle icon="💡">Suggested Response</CardTitle>
        <div className="flex gap-1.5">
          <Button variant="ghost" size="xs" onClick={handleCopy}>
            {copied ? '✓ Copied' : 'Copy'}
          </Button>
          {onUse && (
            <Button size="xs" onClick={() => onUse(data.suggested_response)}>
              Use
            </Button>
          )}
        </div>
      </CardHeader>

      {/* Suggestion */}
      <div className="bg-surface-850 border border-brand-500/20 rounded-lg p-3 mb-3">
        <p className="text-sm text-slate-200 leading-relaxed">{data.suggested_response}</p>
      </div>

      {/* Tips */}
      {data.communication_tips?.length > 0 && (
        <div className="mb-3">
          <span className="text-xs text-slate-400 block mb-1.5">💬 Communication Tips</span>
          <ul className="space-y-1">
            {data.communication_tips.map((tip, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                <span className="text-brand-400">•</span> {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Do Nots */}
      {data.do_nots?.length > 0 && (
        <div>
          <span className="text-xs text-slate-400 block mb-1.5">🚫 Avoid Saying</span>
          <ul className="space-y-1">
            {data.do_nots.slice(0, 2).map((item, i) => (
              <li key={i} className="text-xs text-red-300 flex items-start gap-1.5">
                <span>✕</span> {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
