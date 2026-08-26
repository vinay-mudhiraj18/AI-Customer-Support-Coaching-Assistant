import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import { APP_NAME } from '@/utils/constants'
import { AuthContext } from '@/context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useContext(AuthContext)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    const success = await login(email, password)
    setLoading(false)
    if (success) {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12" style={{ background: '#0E0F13' }}>
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-4" style={{ background: '#A855F7' }}>
             <span className="text-surface-950 text-xl font-bold">AI</span>
          </div>
          <h1 className="text-2xl font-bold text-ink-primary mb-1.5">Welcome back</h1>
          <p className="text-sm text-ink-secondary">Sign in to your {APP_NAME} account</p>
        </div>

        <div className="card p-6 border border-edge" style={{ background: '#181A21' }}>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="input w-full"
                style={{ background: '#0E0F13' }}
                required
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Password
                </label>
                <Link to="#" className="text-xs text-purple hover:text-purple-300 transition-colors">Forgot password?</Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input w-full"
                style={{ background: '#0E0F13' }}
                required
              />
            </div>

            <Button type="submit" size="lg" className="w-full mt-2" loading={loading} disabled={loading}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-ink-secondary">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple font-medium hover:text-purple-300 transition-colors">
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
