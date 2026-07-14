import { cn } from '@/utils/helpers'

const variants = {
  purple:  'badge-purple',
  green:   'badge-green',
  copper:  'badge-copper',
  gray:    'badge-gray',
  // legacy aliases
  gold:    'badge-purple',
  red:     'badge-copper',
  yellow:  'badge-purple',
  blue:    'badge-green',
  orange:  'badge-copper',
}

const dotColors = {
  purple: 'bg-[#A855F7]',
  green:  'bg-[#4dab99]',
  copper: 'bg-[#C97B4A]',
  gray:   'bg-[#8B8D96]',
  gold:   'bg-[#A855F7]',
  red:    'bg-[#C97B4A]',
  yellow: 'bg-[#A855F7]',
  blue:   'bg-[#4dab99]',
  orange: 'bg-[#C97B4A]',
}

export default function Badge({ children, variant = 'gray', className, dot = false }) {
  return (
    <span className={cn('badge', variants[variant] || 'badge-gray', className)}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant] || 'bg-[#8B8D96]')} />}
      {children}
    </span>
  )
}
