import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import { APP_NAME } from '@/utils/constants'
import { AuthContext } from '@/context/AuthContext'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useContext(AuthContext)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    const success = await register(name, email, password)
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
          <h1 className="text-2xl font-bold text-ink-primary mb-1.5">Create an account</h1>
          <p className="text-sm text-ink-secondary">Join {APP_NAME} to get started</p>
        </div>

        <div className="card p-6 border border-edge" style={{ background: '#181A21' }}>
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="John Doe"
                className="input w-full"
                style={{ background: '#0E0F13' }}
                required
              />
            </div>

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
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="input w-full"
                style={{ background: '#0E0F13' }}
                required
              />
            </div>

            <Button type="submit" size="lg" className="w-full mt-2" loading={loading} disabled={loading}>
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-ink-secondary">
            Already have an account?{' '}
            <Link to="/login" className="text-purple font-medium hover:text-purple-300 transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
