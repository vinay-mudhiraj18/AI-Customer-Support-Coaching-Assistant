import { Link } from 'react-router-dom'
import { APP_NAME } from '@/utils/constants'
import StatusDot from '@/components/ui/StatusDot'

export default function ConsoleLayout({
  children,
  session,
  connected,
  timer,
  escalationStatus = 'low',
  isResolved = false,
  onEndSession,
  onNewSession,
}) {
  const modeLabel = session?.mode
    ? session.mode.charAt(0).toUpperCase() + session.mode.slice(1)
    : 'Session'

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: '#0E0F13' }}>
      {/* Top bar */}
      <header
        className="h-12 border-b border-edge shrink-0 flex items-center px-5 gap-4 z-40"
        style={{ background: '#181A21' }}
      >
        {/* Left: logo + mode */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: '#A855F7' }}
            >
              <span className="text-surface-950 text-[10px] font-bold">AI</span>
            </div>
            <span className="text-xs font-semibold text-ink-secondary hidden sm:block">{APP_NAME}</span>
          </Link>

          <span className="text-edge text-sm select-none">|</span>

          <span className="text-xs font-medium text-ink-primary truncate">
            {session?.title || `${modeLabel} Mode`}
          </span>

          <span
            className="text-xs px-2 py-0.5 rounded-full shrink-0"
            style={{
              background: 'rgba(168,85,247,0.1)',
              color: '#A855F7',
              border: '1px solid rgba(168,85,247,0.2)',
            }}
          >
            {modeLabel}
          </span>

          {/* Resolved badge — appears when simulator marks conversation done */}
          {isResolved && (
            <span
              className="text-xs px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 animate-fade-in"
              style={{
                background: 'rgba(77,171,153,0.12)',
                color: '#4dab99',
                border: '1px solid rgba(77,171,153,0.25)',
              }}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Resolved
            </span>
          )}
        </div>

        {/* Center: timer */}
        {timer && (
          <div className="font-mono-num text-sm text-ink-secondary tabular-nums">{timer}</div>
        )}

        {/* Right: new-session + escalation + connection */}
        <div className="flex items-center gap-3 shrink-0">
          {/* New Session shortcut */}
          <Link
            to="/configure"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors text-ink-secondary hover:text-ink-primary hover:bg-surface-800"
            title="Start a new session"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New
          </Link>

          <div className="w-px h-4" style={{ background: '#262832' }} />

          <div className="flex items-center gap-1.5">
            <StatusDot status={escalationStatus} size="sm" pulse={escalationStatus === 'critical' || escalationStatus === 'high'} />
            <span className="text-xs text-ink-secondary hidden sm:block capitalize">{escalationStatus} risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <StatusDot status={connected ? 'green' : 'copper'} size="sm" pulse={!connected} />
            <span className="text-xs text-ink-secondary">{connected ? 'Live' : 'Connecting'}</span>
          </div>
        </div>
      </header>

      {/* Resolved banner (full-width, below header) */}
      {isResolved && (
        <div
          className="shrink-0 flex items-center justify-between px-5 py-2 text-xs animate-fade-in"
          style={{
            background: 'rgba(77,171,153,0.08)',
            borderBottom: '1px solid rgba(77,171,153,0.2)',
          }}
        >
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-emerald-400 font-medium">
              The customer's issue has been resolved. End the session to generate the performance report.
            </span>
          </div>
          {onEndSession && (
            <button
              onClick={onEndSession}
              className="ml-4 shrink-0 px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
              style={{ background: 'rgba(77,171,153,0.15)', color: '#4dab99', border: '1px solid rgba(77,171,153,0.3)' }}
            >
              End &amp; Report →
            </button>
          )}
        </div>
      )}

      {/* Content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {children}
      </main>
    </div>
  )
}
