import { useCoaching } from '@/hooks/useCoaching'

export default function TypingIndicator() {
  const { thinkingStage } = useCoaching()

  const textMap = {
    analyzing: "AI Coach is analyzing...",
    retrieving: "Retrieving knowledge...",
    coaching: "Generating coaching suggestions..."
  }

  const label = textMap[thinkingStage] || "AI Coach is thinking..."

  return (
    <div className="flex items-center gap-2 animate-fade-in pl-1">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
        style={{
          background: 'rgba(168,85,247,0.12)',
          color: '#A855F7',
          border: '1px solid rgba(168,85,247,0.2)',
        }}
      >
        AI
      </div>
      <div
        className="flex items-center gap-3 px-4 py-2.5 rounded-2xl"
        style={{
          background: '#181A21',
          border: '1px solid #262832',
          borderTopLeftRadius: '4px',
        }}
      >
        <span className="text-xs text-ink-secondary font-medium">{label}</span>
        <div className="flex items-center gap-0.5">
          {[0, 0.2, 0.4].map((delay, i) => (
            <span
              key={i}
              className="w-1 h-1 rounded-full animate-pulse"
              style={{ background: '#A855F7', animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
