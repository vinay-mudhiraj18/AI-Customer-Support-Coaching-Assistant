import { Link } from 'react-router-dom'

const MODES = [
  {
    key: 'simulator',
    label: 'Simulator',
    desc: 'AI plays the customer. You practice as the agent.',
  },
  {
    key: 'manual',
    label: 'Manual',
    desc: 'Paste real customer messages and get live coaching.',
  },
  {
    key: 'replay',
    label: 'Replay',
    desc: 'Step through a past conversation to review performance.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0E0F13' }}>
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-2xl mx-auto w-full">
        <p className="text-xs font-medium uppercase tracking-widest mb-6" style={{ color: '#A855F7' }}>
          Real-time AI coaching
        </p>

        <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-ink-primary mb-4 text-balance">
          Coach agents while the<br />conversation is live
        </h1>

        <p className="text-base text-ink-secondary leading-relaxed mb-10 max-w-lg">
          The AI-Powered Assistant watches every customer message and instantly surfaces intent, sentiment,
          suggested replies, knowledge articles, and escalation risk — all in one quiet sidebar.
        </p>

        <Link
          to="/configure"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-[10px] text-sm font-semibold transition-all"
          style={{ background: '#A855F7', color: '#0E0F13' }}
        >
          Start Session
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </section>

      {/* Modes */}
      <section className="max-w-3xl mx-auto w-full px-6 pb-20">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-secondary mb-5 text-center">
          Three ways to run a session
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {MODES.map(({ key, label, desc }) => (
            <Link
              key={key}
              to={`/configure?mode=${key}`}
              className="card p-5 hover:border-edge-light transition-all group"
            >
              <p className="text-sm font-semibold text-ink-primary mb-1 group-hover:text-purple transition-colors">
                {label}
              </p>
              <p className="text-xs text-ink-secondary leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
