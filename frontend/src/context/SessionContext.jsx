import { createContext, useContext, useState, useCallback } from 'react'
import { sessionService } from '@/services/sessionService'
import toast from 'react-hot-toast'

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)

  const createSession = useCallback(async (payload) => {
    setLoading(true)
    try {
      const data = await sessionService.create(payload)
      setSession(data)
      toast.success('Session started!')
      return data
    } catch {
      // error already toasted by interceptor
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const loadSession = useCallback(async (sessionId) => {
    setLoading(true)
    try {
      const data = await sessionService.get(sessionId)
      setSession(data)
      return data
    } catch {
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const closeSession = useCallback(async (sessionId) => {
    try {
      const data = await sessionService.close(sessionId)
      setSession(data)
      return data
    } catch {
      return null
    }
  }, [])

  const clearSession = useCallback(() => setSession(null), [])

  return (
    <SessionContext.Provider value={{ session, sessions, loading, createSession, loadSession, closeSession, clearSession }}>
      {children}
    </SessionContext.Provider>
  )
}

export const useSessionContext = () => {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSessionContext must be used inside SessionProvider')
  return ctx
}
