import { useState, useRef, useCallback } from 'react'
import { cn } from '@/utils/helpers'

export default function MessageInput({ onSendAgent, mode, disabled, isThinking }) {
  const [text, setText] = useState('')
  const [role, setRole] = useState('agent')
  const ref = useRef(null)

  const handleSubmit = useCallback((e) => {
    e?.preventDefault()
    if (!text.trim() || disabled || isThinking) return
    onSendAgent(role, text.trim())
    setText('')
    ref.current?.focus()
  }, [text, disabled, isThinking, role, onSendAgent])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div
      className="border-t border-edge px-4 py-3 shrink-0 flex flex-col gap-2"
      style={{ background: '#181A21' }}
    >
      {mode === 'manual' && (
        <div className="flex gap-2 mb-1">
          <button
            type="button"
            onClick={() => setRole('agent')}
            className={cn(
              'px-3 py-1 rounded text-xs font-semibold transition-colors',
              role === 'agent' ? 'bg-purple text-surface-950' : 'bg-surface-850 text-ink-secondary hover:text-ink-primary'
            )}
          >
            Agent Reply
          </button>
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={cn(
              'px-3 py-1 rounded text-xs font-semibold transition-colors',
              role === 'customer' ? 'bg-emerald-500 text-surface-950' : 'bg-surface-850 text-ink-secondary hover:text-ink-primary'
            )}
          >
            Customer Message
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2 items-end">
        <textarea
          ref={ref}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={role === 'agent' ? "Type your reply as the agent…" : "Paste customer message here…"}
          disabled={disabled}
          rows={1}
          className={cn(
            'flex-1 resize-none px-4 py-2.5 rounded-[10px] text-sm leading-relaxed',
            'text-ink-primary placeholder-ink-tertiary',
            'border border-edge focus:outline-none focus:border-purple transition-colors',
            'disabled:opacity-40',
            'max-h-32 overflow-y-auto'
          )}
          style={{ background: '#0E0F13' }}
          onInput={e => {
            e.target.style.height = 'auto'
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
          }}
        />
        <button
          type="submit"
          disabled={!text.trim() || disabled || isThinking}
          className="shrink-0 w-9 h-9 rounded-[10px] flex items-center justify-center transition-colors disabled:opacity-40"
          style={{ background: '#A855F7' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="#0E0F13">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </form>
    </div>
  )
}
