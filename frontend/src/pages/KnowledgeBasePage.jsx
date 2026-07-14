import { useEffect, useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { knowledgeService } from '@/services/knowledgeService'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { cn } from '@/utils/helpers'
import toast from 'react-hot-toast'



function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

/* ------------------------------------------------------------------ */
/* Status chip                                                           */
/* ------------------------------------------------------------------ */
function StatusChip({ status }) {
  const styles = {
    indexed: { color: '#4dab99',  bg: 'rgba(62,142,126,0.1)',   border: 'rgba(62,142,126,0.2)',  label: 'Indexed' },
    pending: { color: '#C9A34E',  bg: 'rgba(201,163,78,0.1)',   border: 'rgba(201,163,78,0.2)',  label: 'Indexing…' },
    error:   { color: '#C97B4A',  bg: 'rgba(201,123,74,0.1)',   border: 'rgba(201,123,74,0.2)',  label: 'Error' },
  }
  const s = styles[status] || styles.pending

  return (
    <span
      className="text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}
    >
      {s.label}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Upload modal                                                          */
/* ------------------------------------------------------------------ */
function UploadModal({ open, onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  })

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setProgress(0)
    try {
      const result = await knowledgeService.upload(file, setProgress)
      toast.success(`"${file.name}" is being indexed`)
      onSuccess?.(result)
      onClose()
      setFile(null)
    } catch {
      // interceptor handles toast
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  const handleClose = () => {
    if (!uploading) { setFile(null); onClose() }
  }

  return (
    <Modal open={open} onClose={handleClose} title="Add document to knowledge base">
      <div className="space-y-4">
        {/* Drop zone */}
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed rounded-[10px] p-8 text-center cursor-pointer transition-colors',
            isDragActive ? 'border-purple' : 'border-edge hover:border-edge-light'
          )}
          style={{ background: '#0E0F13' }}
        >
          <input {...getInputProps()} />
          {file ? (
            <div>
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3"
                style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)' }}
              >
                <svg className="w-5 h-5" style={{ color: '#A855F7' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-ink-primary">{file.name}</p>
              <p className="text-xs text-ink-secondary mt-0.5">{formatSize(file.size)}</p>
              <button
                onClick={e => { e.stopPropagation(); setFile(null) }}
                className="text-xs text-ink-tertiary hover:text-ink-secondary mt-2 transition-colors"
              >
                Remove
              </button>
            </div>
          ) : (
            <div>
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3"
                style={{ background: '#181A21', border: '1px solid #262832' }}
              >
                <svg className="w-5 h-5 text-ink-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <p className="text-sm text-ink-primary">Drop a file here or click to browse</p>
              <p className="text-xs text-ink-secondary mt-1">PDF, TXT, DOCX · up to 20 MB</p>
            </div>
          )}
        </div>

        {/* Progress */}
        {uploading && (
          <div>
            <div className="flex items-center justify-between text-xs text-ink-secondary mb-1.5">
              <span>Uploading &amp; indexing…</span>
              <span className="font-mono-num">{progress}%</span>
            </div>
            <div className="h-1 rounded-full" style={{ background: '#262832' }}>
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{ width: `${progress}%`, background: '#A855F7' }}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={handleClose} disabled={uploading}>Cancel</Button>
          <Button onClick={handleUpload} disabled={!file || uploading} loading={uploading}>
            Upload &amp; index
          </Button>
        </div>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Empty state                                                           */
/* ------------------------------------------------------------------ */
function EmptyState({ onUpload }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
        style={{ background: '#181A21', border: '1px solid #262832' }}
      >
        <svg className="w-7 h-7 text-ink-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-ink-primary mb-1">No documents yet</p>
      <p className="text-sm text-ink-secondary mb-6 max-w-xs">
        Upload FAQs, policies, and guides — the AI will retrieve relevant snippets during live sessions.
      </p>
      <Button onClick={onUpload}>Upload first document</Button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                  */
/* ------------------------------------------------------------------ */
export default function KnowledgeBasePage() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploadOpen, setUploadOpen] = useState(false)

  useEffect(() => {
    knowledgeService.list()
      .then(data => setDocs(data?.files || []))
      .catch(() => setDocs([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    try {
      await knowledgeService.delete(id)
      setDocs(prev => prev.filter(d => d.id !== id))
      toast.success('Document removed')
    } catch {
      // toast from interceptor
    }
  }

  const handleUploadSuccess = (newDoc) => {
    if (newDoc) setDocs(prev => [newDoc, ...prev])
    // reload list
    knowledgeService.list()
      .then(data => { if (data?.files) setDocs(data.files) })
      .catch(() => {})
  }

  return (
    <div className="min-h-screen" style={{ background: '#0E0F13' }}>
      {/* Header */}
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-2 flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink-primary">Knowledge Base</h1>
          <p className="text-sm text-ink-secondary mt-1">
            Documents indexed here are retrieved automatically during coaching sessions.
          </p>
        </div>
        <Button onClick={() => setUploadOpen(true)}>
          Upload document
        </Button>
      </div>

      {/* List */}
      <div className="max-w-3xl mx-auto px-6 py-6">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : docs.length === 0 ? (
          <EmptyState onUpload={() => setUploadOpen(true)} />
        ) : (
          <div
            className="card overflow-hidden"
          >
            {/* Column headers */}
            <div
              className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-2.5 border-b border-edge"
              style={{ background: '#0E0F13' }}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-tertiary">Document</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-tertiary text-right">Chunks</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-tertiary text-right">Added</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-tertiary text-right">Status</span>
            </div>

            {/* Rows */}
            {docs.map((doc, i) => (
              <div
                key={doc.id}
                className={cn(
                  'grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-3.5 items-center group',
                  i < docs.length - 1 && 'border-b border-edge'
                )}
                style={{ background: '#181A21' }}
                onMouseEnter={e => e.currentTarget.style.background = '#1e2028'}
                onMouseLeave={e => e.currentTarget.style.background = '#181A21'}
              >
                {/* Filename */}
                <div className="flex items-center gap-3 min-w-0">
                  <svg className="w-4 h-4 shrink-0 text-ink-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-sm text-ink-primary truncate">{doc.filename}</span>
                </div>

                {/* Chunk count */}
                <span className="text-xs font-mono-num text-ink-secondary text-right">
                  {doc.chunk_count ?? '—'} chunks
                </span>

                {/* Date */}
                <span className="text-xs text-ink-secondary text-right">
                  {doc.created_at ? formatDate(doc.created_at) : '—'}
                </span>

                {/* Status + delete */}
                <div className="flex items-center gap-2 justify-end">
                  <StatusChip status={doc.status || 'indexed'} />
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-ink-tertiary hover:text-copper-400 p-1 rounded"
                    aria-label="Remove document"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  )
}
