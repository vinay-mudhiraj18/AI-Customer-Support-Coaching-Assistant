import { createContext, useContext, useState, useCallback } from 'react'

const CoachingContext = createContext(null)

const INITIAL_STATE = {
  intentAnalysis: null,
  knowledgeResults: null,
  coaching: null,
  escalation: null,
  simulatorMessage: null,
  isThinking: false,
  thinkingStage: null,
  isResolved: false,
  lastUpdated: null,
}

export function CoachingProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE)
  const [messages, setMessages] = useState([])

  const updateCoaching = useCallback((wsData) => {
    setState(prev => ({
      intentAnalysis:  wsData.intent_analysis  ?? null,
      knowledgeResults:wsData.knowledge_results ?? null,
      coaching:        wsData.coaching          ?? null,
      escalation:      wsData.escalation        ?? null,
      simulatorMessage:wsData.simulator_message ?? null,
      isThinking: false,
      thinkingStage: null,
      // Once resolved, stay resolved until session is explicitly cleared
      isResolved: prev.isResolved || (wsData.simulator_message?.is_resolved === true),
      lastUpdated: Date.now(),
    }))
  }, [])

  const setThinking = useCallback((val, stage = null) => {
    setState(prev => ({ ...prev, isThinking: val, thinkingStage: stage }))
  }, [])

  const addMessage = useCallback((msg) => {
    setMessages(prev => [...prev, { ...msg, id: msg.id || Date.now().toString(), timestamp: new Date() }])
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setState(INITIAL_STATE)
  }, [])

  return (
    <CoachingContext.Provider value={{ ...state, messages, updateCoaching, setThinking, addMessage, clearMessages }}>
      {children}
    </CoachingContext.Provider>
  )
}

export const useCoachingContext = () => {
  const ctx = useContext(CoachingContext)
  if (!ctx) throw new Error('useCoachingContext must be used inside CoachingProvider')
  return ctx
}
