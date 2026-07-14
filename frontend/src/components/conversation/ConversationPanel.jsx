import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'
import TypingIndicator from './TypingIndicator'
import { scrollToBottom, cn } from '@/utils/helpers'

/* ------------------------------------------------------------------ */
/* Conversation Timeline (Replay Mode)                                  */
/* ------------------------------------------------------------------ */
function ReplayTimeline({ transcript, currentIndex, onJumpTo }) {
  const activeRef = useRef(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [currentIndex])

  if (!transcript?.length) return null

  return (
    <div
      className="border-b border-edge shrink-0 flex flex-col"
      style={{ background: '#181A21', maxHeight: '160px' }}
    >
      <div className="px-4 py-2 border-b border-edge flex items-center justify-between">
        <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider">
          Timeline
        </p>
        <span className="text-xs font-mono text-ink-tertiary">
          {Math.min(currentIndex, transcript.length)} / {transcript.length}
        </span>
      </div>
      <div className="overflow-x-auto overflow-y-hidden flex items-stretch gap-1 px-3 py-2 scroll-smooth">
        {transcript.map((msg, i) => {
          const isVisited = i < currentIndex
          const isActive = i === currentIndex - 1
          const isCustomer = msg.role === 'customer'
          return (
            <button
              key={i}
              ref={isActive ? activeRef : null}
              onClick={() => onJumpTo?.(i + 1)}
              title={`${msg.role}: ${msg.content.slice(0, 60)}…`}
              className={cn(
                'shrink-0 flex flex-col items-center gap-1 px-1.5 py-1 rounded-lg transition-all cursor-pointer',
                isActive ? 'ring-1 ring-purple bg-purple/10' : 'hover:bg-surface-800',
              )}
              style={{ minWidth: '44px' }}
            >
              {/* Dot */}
              <div
                className="w-3 h-3 rounded-full transition-colors"
                style={{
                  background: isActive
                    ? '#A855F7'
                    : isVisited
                    ? (isCustomer ? '#4dab99' : '#5B8EF7')
                    : '#3a3c46',
                }}
              />
              {/* Label */}
              <span
                className="text-[9px] font-semibold uppercase leading-none"
                style={{ color: isActive ? '#A855F7' : isVisited ? '#6B8EA0' : '#4a4c58' }}
              >
                {isCustomer ? 'C' : 'A'}{i + 1}
              </span>
            </button>
          )
        })}
      </div>
      {/* Progress bar */}
      <div className="h-0.5 mx-3 mb-2 rounded-full" style={{ background: '#262832' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: transcript.length > 0 ? `${(currentIndex / transcript.length) * 100}%` : '0%',
            background: 'linear-gradient(90deg, #A855F7, #6B8EF7)',
          }}
        />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* ConversationPanel                                                    */
/* ------------------------------------------------------------------ */
export default function ConversationPanel({
  messages,
  isThinking,
  onSendMessage,
  mode,
  disabled,
  replayTranscript,
  replayIndex,
  onJumpTo,
}) {
  const containerRef = useRef(null)

  useEffect(() => {
    scrollToBottom(containerRef)
  }, [messages, isThinking])

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-col h-full min-h-0 border-r border-edge" style={{ background: '#0E0F13' }}>
      {/* Header */}
      <div
        className="px-5 py-3 border-b border-edge shrink-0 flex items-center justify-between"
        style={{ background: '#181A21' }}
      >
        <div>
          <p className="text-sm font-semibold text-ink-primary">Conversation</p>
          <p className="text-xs text-ink-secondary">{messages.length} messages</p>
        </div>
      </div>

      {/* Replay Timeline */}
      {mode === 'replay' && replayTranscript?.length > 0 && (
        <ReplayTimeline
          transcript={replayTranscript}
          currentIndex={replayIndex}
          onJumpTo={onJumpTo}
        />
      )}

      {/* Messages */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-5 py-5 space-y-4"
      >
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-40 select-none">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: '#181A21', border: '1px solid #262832' }}
            >
              <svg className="w-5 h-5 text-ink-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-ink-secondary">
                {mode === 'simulator' ? 'AI will send the first customer message' :
                 mode === 'manual' ? 'Add the first customer message to begin' :
                 'Press Play or Next to start the replay'}
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <MessageBubble key={msg.id || i} message={msg} />
          ))
        )}
        {isThinking && <TypingIndicator />}
      </div>

      {/* Input — hidden for replay mode */}
      {mode !== 'replay' && (
        <MessageInput
          onSendAgent={onSendMessage}
          mode={mode}
          disabled={disabled}
          isThinking={isThinking}
        />
      )}
    </div>
  )
}
