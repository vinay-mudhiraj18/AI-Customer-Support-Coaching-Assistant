import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { sessionService } from '@/services/sessionService'

export default function HistoryPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = () => {
    setLoading(true)
    sessionService.list(50, 0)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session?')) return
    try {
      await sessionService.delete(id)
      loadData()
    } catch (e) {
      console.error(e)
    }
  }

  const handleDeleteAll = async () => {
    if (!window.confirm('Are you sure you want to delete ALL sessions? This cannot be undone.')) return
    try {
      await sessionService.deleteAll()
      loadData()
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-6">
        <div className="skeleton h-8 w-48 mb-8" />
        <div className="space-y-4">
          <div className="skeleton h-16 w-full rounded-xl" />
          <div className="skeleton h-16 w-full rounded-xl" />
          <div className="skeleton h-16 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (!data || !data.sessions) {
    return <div className="p-8 text-ink-secondary">Failed to load session history.</div>
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary mb-2">Session History</h1>
          <p className="text-sm text-ink-secondary">View past sessions and their performance reports.</p>
        </div>
        {data.sessions.length > 0 && (
          <button
            onClick={handleDeleteAll}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-copper-400/30 text-copper-400 hover:bg-copper-400/10 transition-colors"
          >
            Delete All
          </button>
        )}
      </div>

      <div className="card divide-y divide-[#262832]">
        {data.sessions.length === 0 ? (
          <div className="p-8 text-center text-ink-secondary">No sessions found.</div>
        ) : (
          data.sessions.map(session => (
            <div key={session.id} className="p-5 flex items-center justify-between hover:bg-[#111319] transition-colors">
              <div>
                <h3 className="font-semibold text-ink-primary mb-1">
                  {session.title || 'Untitled Session'}
                </h3>
                <div className="flex items-center gap-3 text-xs text-ink-tertiary">
                  <span className="capitalize px-2 py-0.5 rounded-full bg-surface-850 border border-edge text-ink-secondary">
                    {session.mode}
                  </span>
                  <span>{new Date(session.created_at).toLocaleDateString()} {new Date(session.created_at).toLocaleTimeString()}</span>
                  {session.topic && <span>• {session.topic}</span>}
                  {session.status === 'active' && (
                    <span className="text-emerald-400">• Active</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {session.status === 'active' ? (
                  <Link
                    to={`/console/${session.id}`}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-purple/30 text-purple hover:bg-purple/10 transition-colors"
                  >
                    Resume
                  </Link>
                ) : (
                  <Link
                    to={`/report/${session.id}`}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-edge text-ink-secondary hover:text-ink-primary hover:bg-surface-800 transition-colors"
                  >
                    View Report
                  </Link>
                )}
                <button
                  onClick={() => handleDelete(session.id)}
                  className="px-3 py-2 rounded-lg text-sm font-medium border border-edge text-ink-secondary hover:text-copper-400 hover:border-copper-400/30 hover:bg-copper-400/10 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
