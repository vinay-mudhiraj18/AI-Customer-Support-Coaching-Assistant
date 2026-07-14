import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-6" style={{ background: '#0E0F13' }}>
      <div className="space-y-4">
        <p className="font-mono-num font-bold text-ink-tertiary" style={{ fontSize: '80px', lineHeight: 1 }}>404</p>
        <p className="text-lg font-semibold text-ink-primary">Page not found</p>
        <p className="text-sm text-ink-secondary">The page you're looking for doesn't exist.</p>
        <div className="pt-2">
          <Link to="/"><Button>Back to home</Button></Link>
        </div>
      </div>
    </div>
  )
}
