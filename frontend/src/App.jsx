import { Routes, Route } from 'react-router-dom'
import { SessionProvider } from '@/context/SessionContext'
import { CoachingProvider } from '@/context/CoachingContext'
import MainLayout from '@/layouts/MainLayout'
import LandingPage from '@/pages/LandingPage'
import Dashboard from '@/pages/Dashboard'
import SessionConfig from '@/pages/SessionConfig'
import CoachingConsole from '@/pages/CoachingConsole'
import ReportPage from '@/pages/ReportPage'
import KnowledgeBasePage from '@/pages/KnowledgeBasePage'
import HistoryPage from '@/pages/HistoryPage'
import NotFound from '@/pages/NotFound'

export default function App() {
  return (
    <SessionProvider>
      <CoachingProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/configure" element={<SessionConfig />} />
            <Route path="/knowledge" element={<KnowledgeBasePage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Route>
          <Route path="/console/:sessionId" element={<CoachingConsole />} />
          <Route path="/report/:sessionId" element={<ReportPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </CoachingProvider>
    </SessionProvider>
  )
}
