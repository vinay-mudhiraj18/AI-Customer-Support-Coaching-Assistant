import { useState } from 'react'
import KnowledgeCard from './KnowledgeCard'
import UploadModal from './UploadModal'
import Button from '@/components/ui/Button'
import { SkeletonCard } from '@/components/ui/Skeleton'

export default function KnowledgePanel({ results, loading }) {
  const [uploadOpen, setUploadOpen] = useState(false)

  const snippets = results?.snippets || []

  return (
    <div className="flex flex-col h-full bg-surface-900 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-200">Knowledge Base</h2>
            <p className="text-xs text-slate-500">
              {snippets.length > 0 ? `${snippets.length} relevant articles` : 'RAG retrieval'}
            </p>
          </div>
          <Button variant="ghost" size="xs" onClick={() => setUploadOpen(true)}>
            + Upload
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : snippets.length > 0 ? (
          <>
            {results?.context_summary && (
              <div className="bg-brand-500/10 border border-brand-500/20 rounded-lg p-3">
                <p className="text-xs text-brand-300 leading-relaxed">{results.context_summary}</p>
              </div>
            )}
            {snippets.map((snippet, i) => (
              <KnowledgeCard key={i} snippet={snippet} />
            ))}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center space-y-2 opacity-50">
            <span className="text-3xl">📚</span>
            <p className="text-sm text-slate-400">Knowledge articles appear here</p>
            <p className="text-xs text-slate-600">Based on the customer's intent</p>
          </div>
        )}
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={() => {}}
      />
    </div>
  )
}
