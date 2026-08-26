import { Outlet, Link, useLocation } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from '@/context/AuthContext'
import { APP_NAME } from '@/utils/constants'

const navLinks = [
  { to: '/',             label: 'Home' },
  { to: '/dashboard',    label: 'Dashboard' },
  { to: '/knowledge',   label: 'Knowledge Base' },
  { to: '/history',     label: 'History' },
]

export default function MainLayout() {
  const location = useLocation()
  const { user, logout } = useContext(AuthContext)

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0E0F13' }}>
      {/* Nav */}
      <nav
        className="sticky top-0 z-50 border-b border-edge"
        style={{ background: 'rgba(14,15,19,0.92)', backdropFilter: 'blur(12px)' }}
      >
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: '#A855F7' }}
            >
              <span className="text-surface-950 text-xs font-bold">AI</span>
            </div>
            <span className="text-sm font-semibold text-ink-primary">{APP_NAME}</span>
          </Link>

          <div className="flex items-center gap-1">
            {navLinks.map(({ to, label }) => {
              const active = location.pathname === to
              return (
                <Link
                  key={to}
                  to={to}
                  className={`px-3.5 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? 'text-ink-primary bg-surface-800'
                      : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-800'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
            {user ? (
              <button
                onClick={logout}
                className="ml-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors text-ink-secondary hover:text-ink-primary hover:bg-surface-800"
              >
                Log Out
              </button>
            ) : (
              <Link
                to="/login"
                className="ml-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors text-ink-secondary hover:text-ink-primary hover:bg-surface-800"
              >
                Log In
              </Link>
            )}
            <Link
              to="/configure"
              className="ml-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
              style={{ background: '#A855F7', color: '#0E0F13' }}
            >
              Start Session
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
