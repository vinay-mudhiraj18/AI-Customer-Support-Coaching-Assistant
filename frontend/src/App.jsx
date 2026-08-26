import { Routes, Route, Navigate } from 'react-router-dom'
import { SessionProvider } from '@/context/SessionContext'
import { CoachingProvider } from '@/context/CoachingContext'
import { AuthProvider, AuthContext } from '@/context/AuthContext'
import { useContext } from 'react'
import MainLayout from '@/layouts/MainLayout'
import LandingPage from '@/pages/LandingPage'
import Dashboard from '@/pages/Dashboard'
import SessionConfig from '@/pages/SessionConfig'
import CoachingConsole from '@/pages/CoachingConsole'
import ReportPage from '@/pages/ReportPage'
import KnowledgeBasePage from '@/pages/KnowledgeBasePage'
import HistoryPage from '@/pages/HistoryPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import NotFound from '@/pages/NotFound'

function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext)
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <SessionProvider>
        <CoachingProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/" element={<MainLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="configure" element={<ProtectedRoute><SessionConfig /></ProtectedRoute>} />
              <Route path="knowledge" element={<ProtectedRoute><KnowledgeBasePage /></ProtectedRoute>} />
              <Route path="history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            </Route>
            <Route path="/console/:sessionId" element={<ProtectedRoute><CoachingConsole /></ProtectedRoute>} />
            <Route path="/report/:sessionId" element={<ProtectedRoute><ReportPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </CoachingProvider>
      </SessionProvider>
    </AuthProvider>
  )
}
