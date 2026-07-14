import { cn } from '@/utils/helpers'

const colors = {
  green:  'bg-[#4dab99]',
  purple: 'bg-[#A855F7]',
  gold:   'bg-[#A855F7]',
  copper: 'bg-[#C97B4A]',
  gray:   'bg-[#8B8D96]',
  // legacy
  low:      'bg-[#4dab99]',
  medium:   'bg-[#A855F7]',
  high:     'bg-[#C97B4A]',
  critical: 'bg-[#C97B4A]',
}

export default function StatusDot({ status = 'gray', pulse = false, size = 'md', className }) {
  const sizes = { sm: 'w-1.5 h-1.5', md: 'w-2 h-2', lg: 'w-2.5 h-2.5' }
  const colorClass = colors[status] || colors.gray

  return (
    <span className={cn('relative inline-flex', sizes[size], className)}>
      {pulse && (
        <span className={cn('absolute inset-0 rounded-full opacity-50 animate-ping', colorClass)} />
      )}
      <span className={cn('relative rounded-full', colorClass, sizes[size])} />
    </span>
  )
}
