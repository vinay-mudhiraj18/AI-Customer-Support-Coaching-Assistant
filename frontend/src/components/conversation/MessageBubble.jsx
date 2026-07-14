import { cn } from '@/utils/helpers'
import { formatTime } from '@/utils/formatters'

export default function MessageBubble({ message }) {
  const isCustomer = message.role === 'customer'
  const isSystem   = message.role === 'system'

  if (isSystem) {
    return (
      <div className="flex justify-center my-3">
        <span
          className="text-xs px-3 py-1 rounded-full"
          style={{ color: '#8B8D96', background: '#181A21', border: '1px solid #262832' }}
        >
          {message.content}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('flex gap-3 animate-fade-in', isCustomer ? 'flex-row' : 'flex-row-reverse')}>
      {/* Avatar */}
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-1"
        style={
          isCustomer
            ? { background: 'rgba(201,123,74,0.12)', color: '#e09268', border: '1px solid rgba(201,123,74,0.2)' }
            : { background: 'rgba(201,163,78,0.12)', color: '#C9A34E', border: '1px solid rgba(201,163,78,0.2)' }
        }
      >
        {isCustomer ? 'C' : 'A'}
      </div>

      {/* Bubble */}
      <div className={cn('max-w-[76%] space-y-1', isCustomer ? '' : 'items-end flex flex-col')}>
        <div
          className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
          style={
            isCustomer
              ? {
                  background: '#181A21',
                  color: '#F2F1ED',
                  border: '1px solid #262832',
                  borderTopLeftRadius: '4px',
                }
              : {
                  background: 'rgba(201,163,78,0.12)',
                  color: '#F2F1ED',
                  border: '1px solid rgba(201,163,78,0.2)',
                  borderTopRightRadius: '4px',
                }
          }
        >
          {message.content}
        </div>
        <span className="text-xs px-1" style={{ color: '#5a5c66' }}>
          {message.timestamp ? formatTime(message.timestamp) : ''}
        </span>
      </div>
    </div>
  )
}
