import { useEffect, useCallback, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ConsoleLayout from '@/layouts/ConsoleLayout'
import ConversationPanel from '@/components/conversation/ConversationPanel'
import CoachPanel from '@/components/coaching/CoachPanel'
import Button from '@/components/ui/Button'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useCoaching } from '@/hooks/useCoaching'
import { useSession } from '@/hooks/useSession'
import { sessionService } from '@/services/sessionService'
import { reportService } from '@/services/reportService'
import { getRiskLevel } from '@/utils/helpers'
import { SUPPORT_TOPICS } from '@/utils/constants'
import toast from 'react-hot-toast'

/* ------------------------------------------------------------------ */
/* Session timer hook                                                   */
/* ------------------------------------------------------------------ */
function useTimer() {
  const [seconds, setSeconds] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    ref.current = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(ref.current)
  }, [])

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

/* ------------------------------------------------------------------ */
/* Mock data for demo / disconnected state                              */
/* ------------------------------------------------------------------ */
const MOCK_FEED = [
  {
    intent: {
      intent: 'Billing dispute — double charge',
      secondary_intent: 'Refund request',
      sentiment_score: -0.6,
      emotion: 'frustrated',
      frustration_level: 7,
    },
    coaching: {
      suggested_response: "I completely understand how frustrating that must be. Let me pull up your account right now and look into those charges — I'll make sure we get this resolved for you quickly.",
      communication_tips: ['Acknowledge the frustration first', 'Show urgency and ownership'],
      next_best_action: 'Retrieve the customer account ID and verify the transaction in Stripe.',
      tone_feedback: 'Your last message was professional but lacked empathy.',
      tone_score: 6.5,
      empathy_rating: 'medium',
      professionalism_rating: 'high',
      do_nots: ["Don't say 'that shouldn't happen'"],
    },
    knowledge: {
      context_summary: 'Billing disputes handled within 24–48 h. Refunds processed in 5–7 business days.',
      snippets: [
        { source: 'refund_policy.txt', document_title: 'Refund Policy', content: 'Duplicate charges are refunded automatically once confirmed by our billing team. Customers receive email confirmation within 2 business days.', relevance_score: 0.92, category: 'policy', retrieval_reason: 'Retrieved to check guidelines for duplicate charges refund.', relevant_section_summary: 'Duplicate charges are refunded automatically once confirmed.' },
        { source: 'faq.txt', document_title: 'FAQ', content: 'How do I dispute a charge? Contact support with your order number and we will investigate within 48 hours.', relevance_score: 0.81, category: 'faq', retrieval_reason: 'Retrieved to check support response timeline.', relevant_section_summary: 'We investigate charge disputes within 48 hours.' },
      ],
    },
    escalation: { escalation_risk: 0.55, risk_level: 'medium', recommended_action: 'monitor', reasons: ['High frustration tone', 'Billing issue unresolved > 2 exchanges'] },
  },
  {
    intent: {
      intent: 'Requesting immediate refund',
      secondary_intent: 'Cancellation threat',
      sentiment_score: -0.82,
      emotion: 'angry',
      frustration_level: 9,
    },
    coaching: {
      suggested_response: "You're absolutely right to feel this way. I'm escalating this to our billing team right now and confirming your refund will be processed within 24 hours. You'll receive a confirmation email in the next few minutes.",
      communication_tips: ['Set a concrete time expectation', 'Use "I" not "we" to show personal ownership'],
      next_best_action: 'Submit an expedited refund request to the billing manager.',
      tone_feedback: 'Your last message was professional but lacked empathy.',
      tone_score: 4.5,
      empathy_rating: 'low',
      professionalism_rating: 'high',
      do_nots: ["Avoid 'I understand your frustration' without action"],
    },
    knowledge: {
      context_summary: 'Expedited refund possible for verified duplicate charges.',
      snippets: [
        { source: 'refund_policy.txt', document_title: 'Refund Policy', content: 'Verified duplicate charges qualify for expedited 24-hour refund. Billing team can authorize on request from support agent.', relevance_score: 0.97, category: 'policy', retrieval_reason: 'Retrieved for duplicate charge refund approval guidelines.', relevant_section_summary: 'Verified duplicate charges qualify for 24-hour refund.' },
      ],
    },
    escalation: { escalation_risk: 0.78, risk_level: 'high', recommended_action: 'escalate', reasons: ['Cancellation threat detected', 'Sentiment score < -0.8', 'Multiple escalation signals'] },
  },
  {
    intent: {
      intent: 'Confirming refund timeline',
      secondary_intent: '',
      sentiment_score: 0.1,
      emotion: 'neutral',
      frustration_level: 3,
    },
    coaching: {
      suggested_response: "I can confirm that the refund of $49.99 has been submitted and you'll see it within 24 hours. I'll also send you a summary email now. Is there anything else I can help you with today?",
      communication_tips: ['Confirm specifics (amount, timeline)', 'End on an open offer to help'],
      next_best_action: 'Send the transaction refund confirmation receipt to the customer.',
      tone_feedback: 'Your tone was warm, professional, and empathetic. Excellent job!',
      tone_score: 9.0,
      empathy_rating: 'high',
      professionalism_rating: 'high',
      do_nots: [],
    },
    knowledge: {
      context_summary: 'Refund confirmed. Standard timeline 24 hours.',
      snippets: [
        { source: 'faq.txt', document_title: 'FAQ', content: 'Once a refund is approved you will receive a confirmation email and the amount appears in 1–3 business days depending on your bank.', relevance_score: 0.88, category: 'faq', retrieval_reason: 'Retrieved to check refund timeline across different banks.', relevant_section_summary: 'Refund appears in 1-3 business days depending on the bank.' },
      ],
    },
    escalation: { escalation_risk: 0.15, risk_level: 'low', recommended_action: 'continue', reasons: [] },
  },
]

const MOCK_MESSAGES = [
  { id: '1', role: 'customer', content: "Hi, I just noticed I was charged twice this month. Once on the 1st and again on the 5th. I need this fixed immediately.", timestamp: new Date(Date.now() - 240000) },
  { id: '2', role: 'agent', content: "I completely understand how frustrating that must be. Let me pull up your account right now and look into those charges.", timestamp: new Date(Date.now() - 210000) },
  { id: '3', role: 'customer', content: "I've been waiting 10 minutes already. If this isn't sorted out in the next 5 minutes I'm cancelling my subscription.", timestamp: new Date(Date.now() - 180000) },
  { id: '4', role: 'agent', content: "I can see both charges clearly on your account — this is a system error on our side and I'm escalating to billing right now. You'll have a refund within 24 hours.", timestamp: new Date(Date.now() - 120000) },
  { id: '5', role: 'customer', content: "Okay. So I'll see the $49.99 back in my account by tomorrow?", timestamp: new Date(Date.now() - 60000) },
]

/* Speed settings: ms delay between replayed messages in auto-play */
const SPEED_DELAYS = { '1x': 2000, '2x': 1000 }

export default function CoachingConsole() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const { session, loadSession } = useSession()
  const { connected, sendMessage, reconnect } = useWebSocket(sessionId)
  const {
    messages: wsMessages,
    isThinking,
    isResolved,
    intentAnalysis,
    knowledgeResults,
    coaching,
    escalation,
    simulatorMessage,
    addMessage,
    clearMessages,
  } = useCoaching()

  const timer = useTimer()

  // Mock data state — rotates while in demo/disconnected
  const [mockIdx, setMockIdx] = useState(0)
  const [mockMessages] = useState(MOCK_MESSAGES)
  const [useMock, setUseMock] = useState(false)

  // Replay state — fully managed here (not in ConversationPanel)
  const [replayTranscript, setReplayTranscript] = useState([])
  const [replayIndex, setReplayIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [replaySpeed, setReplaySpeed] = useState('1x')
  const isFastForwardingRef = useRef(false)

  // Parse session metadata (for difficulty, etc.)
  const [sessionMeta, setSessionMeta] = useState({})
  useEffect(() => {
    if (session?.metadata_json) {
      try {
        setSessionMeta(JSON.parse(session.metadata_json))
      } catch (e) { }
    }
  }, [session])

  const difficulty = sessionMeta?.difficulty || 'Medium'

  useEffect(() => {
    if (sessionId) loadSession(sessionId).catch(() => setUseMock(true))
    else setUseMock(true)
  }, [sessionId])

  // Rotate mock coaching data every 8s when not connected
  useEffect(() => {
    if (!connected) {
      setUseMock(true)
      const id = setInterval(() => {
        setMockIdx(i => (i + 1) % MOCK_FEED.length)
      }, 8000)
      return () => clearInterval(id)
    }
    setUseMock(false)
  }, [connected])

  // Load replay transcript from session metadata
  useEffect(() => {
    if (session?.mode === 'replay' && session.metadata_json) {
      try {
        const meta = JSON.parse(session.metadata_json)
        if (meta.replay_transcript) {
          setReplayTranscript(meta.replay_transcript)
        }
      } catch (e) { }
    }
  }, [session])

  const sendReplayMessage = useCallback((idx) => {
    if (idx >= replayTranscript.length) return false
    const msg = replayTranscript[idx]
    sendMessage(msg.role, msg.content, false)
    return true
  }, [replayTranscript, sendMessage])

  const handleReplayNext = useCallback(() => {
    if (replayIndex < replayTranscript.length) {
      sendReplayMessage(replayIndex)
      setReplayIndex(i => i + 1)
    } else {
      setIsPlaying(false)
    }
  }, [replayIndex, replayTranscript, sendReplayMessage])

  const handleReplayPrev = useCallback(() => {
    if (replayIndex > 0) setReplayIndex(i => i - 1)
  }, [replayIndex])

  const handleReplayRestart = useCallback(() => {
    setIsPlaying(false)
    setReplayIndex(0)
    clearMessages()
  }, [clearMessages])

  /**
   * Jump to a target message index by fast-forwarding context messages
   * sequentially. If jumping backward, restart first then fast-forward.
   */
  const handleJumpTo = useCallback(async (targetIndex) => {
    if (isFastForwardingRef.current) return
    isFastForwardingRef.current = true
    setIsPlaying(false)

    let current = replayIndex
    if (targetIndex <= replayIndex) {
      // Jumping backward — clear state and start from 0
      clearMessages()
      current = 0
      setReplayIndex(0)
    }

    while (current < targetIndex && current < replayTranscript.length) {
      sendReplayMessage(current)
      current++
      setReplayIndex(current)
      // Small gap between messages to avoid WebSocket flood
      await new Promise(res => setTimeout(res, 150))
    }
    isFastForwardingRef.current = false
  }, [replayIndex, replayTranscript, sendReplayMessage, clearMessages])

  // Auto-play: fires next message after the previous finishes AI processing
  useEffect(() => {
    if (isPlaying && !isThinking) {
      const delay = SPEED_DELAYS[replaySpeed] ?? 2000
      const t = setTimeout(handleReplayNext, delay)
      return () => clearTimeout(t)
    }
  }, [isPlaying, handleReplayNext, isThinking, replaySpeed])

  // Simulator message from WS is now handled early in useWebSocket

  const handleSendMessage = useCallback((role, text) => {
    if (useMock) {
      addMessage?.({ role, content: text, id: Date.now().toString(), timestamp: new Date() })
      return
    }
    sendMessage(role, text, false)
  }, [sendMessage, useMock, addMessage])

  const handleUseResponse = useCallback((text) => {
    handleSendMessage('agent', text)
  }, [handleSendMessage])

  const handleEndSession = useCallback(async () => {
    if (useMock) {
      navigate('/report/demo')
      return
    }
    try {
      await sessionService.close(sessionId)
      toast.loading('Generating report…', { id: 'report' })
      await reportService.generate(sessionId)
      toast.success('Report ready!', { id: 'report' })
      navigate(`/report/${sessionId}`)
    } catch {
      toast.error('Failed to generate report', { id: 'report' })
    }
  }, [sessionId, navigate, useMock])

  // Restart Simulation Control
  const handleRestartSimulation = useCallback(async () => {
    if (useMock) return
    try {
      toast.loading('Restarting simulation...', { id: 'sim-action' })
      await sessionService.clearMessages(sessionId)
      clearMessages()
      reconnect()
      toast.success('Simulation restarted!', { id: 'sim-action' })
    } catch (e) {
      toast.error('Failed to restart simulation', { id: 'sim-action' })
    }
  }, [sessionId, clearMessages, reconnect, useMock])

  // Generate Next Customer Message Control
  const handleGenerateNextMessage = useCallback(() => {
    if (useMock) return
    sendMessage('agent', '', true)
  }, [sendMessage, useMock])

  // Auto-end session when simulator is satisfied
  useEffect(() => {
    if (isResolved && !useMock) {
      handleEndSession()
    }
  }, [isResolved, useMock, handleEndSession])

  // Change Scenario Control
  const handleTopicChange = useCallback(async (newTopic) => {
    if (useMock) return
    try {
      toast.loading('Updating scenario...', { id: 'sim-action' })
      await sessionService.update(sessionId, { topic: newTopic })
      await sessionService.clearMessages(sessionId)
      clearMessages()
      await loadSession(sessionId)
      reconnect()
      toast.success('Scenario updated!', { id: 'sim-action' })
    } catch (e) {
      toast.error('Failed to update scenario', { id: 'sim-action' })
    }
  }, [sessionId, clearMessages, loadSession, reconnect, useMock])

  // Choose real or mock data
  const mock = MOCK_FEED[mockIdx]
  const displayMessages = (wsMessages?.length > 0 ? wsMessages : null) ?? (useMock ? mockMessages : [])
  const displayIntent = intentAnalysis ?? (useMock ? mock.intent : null)
  const displayCoaching = coaching ?? (useMock ? mock.coaching : null)
  const displayKnowledge = knowledgeResults ?? (useMock ? mock.knowledge : null)
  const displayEscalation = escalation ?? (useMock ? mock.escalation : null)
  const escalationLevel = displayEscalation?.risk_level || 'low'

  const isReplay = session?.mode === 'replay'
  const replayDone = replayIndex >= replayTranscript.length && replayTranscript.length > 0

  return (
    <ConsoleLayout
      session={session}
      connected={connected}
      timer={timer}
      escalationStatus={escalationLevel}
      isResolved={isResolved}
      onEndSession={handleEndSession}
    >
      <div className="h-full min-h-0 flex flex-col overflow-hidden">
        {/* Live Session Stats Bar */}
        <div
          className="shrink-0 px-5 py-3 border-b border-edge flex items-center justify-between bg-[#111319] flex-wrap gap-4 z-10"
        >
          <div className="flex items-center gap-6 flex-wrap">
            {/* Intent */}
            <div>
              <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Current Intent</span>
              <span className="text-xs text-ink-primary font-bold mt-0.5 inline-block">
                {displayIntent?.intent || '—'}
              </span>
            </div>

            {/* Sentiment */}
            <div>
              <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Sentiment</span>
              <span
                className="text-xs font-bold mt-0.5 inline-block uppercase"
                style={{
                  color:
                    displayIntent?.sentiment_score > 0.2
                      ? '#4dab99'
                      : displayIntent?.sentiment_score < -0.2
                        ? '#C97B4A'
                        : '#8B8D96',
                }}
              >
                {displayIntent?.sentiment_label || '—'}
              </span>
            </div>

            {/* Message Count */}
            <div>
              <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Messages</span>
              <span className="text-xs text-ink-primary font-bold mt-0.5 inline-block">
                {displayMessages.length}
              </span>
            </div>

            {/* Duration */}
            <div>
              <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Duration</span>
              <span className="text-xs text-ink-primary font-mono-num font-bold mt-0.5 inline-block">
                {timer}
              </span>
            </div>

            {/* Simulator Mode Information */}
            {session?.mode === 'simulator' && (
              <>
                <div className="w-px h-6 bg-edge hidden md:block" />
                <div>
                  <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Scenario</span>
                  <span className="text-xs text-purple font-bold mt-0.5 inline-block">
                    {session.topic || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Persona</span>
                  <span className="text-xs text-ink-primary font-bold mt-0.5 inline-block capitalize">
                    {session.customer_persona || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-tertiary uppercase tracking-wider block font-semibold">Difficulty</span>
                  <span className="text-xs text-ink-primary font-bold mt-0.5 inline-block">
                    {difficulty}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Simulator Controls */}
          {session?.mode === 'simulator' && !useMock && (
            <div className="flex items-center gap-3">
              {/* Change Scenario Dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-ink-secondary font-medium">Change Scenario:</span>
                <select
                  value={session.topic || ''}
                  onChange={e => handleTopicChange(e.target.value)}
                  className="bg-[#181A21] border border-edge text-xs text-ink-primary font-medium rounded-lg px-2.5 py-1 focus:ring-1 focus:ring-purple cursor-pointer focus:outline-none"
                >
                  {SUPPORT_TOPICS.map(t => (
                    <option key={t} value={t} className="bg-[#181A21] text-ink-primary">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Generate Next Customer Message */}
              <button
                onClick={handleGenerateNextMessage}
                disabled={isThinking}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg transition-all bg-purple/10 text-purple border border-purple/20 hover:bg-purple/20 disabled:opacity-40"
                title="Force simulator to generate the next customer reply"
              >
                Send Customer Reply
              </button>

              {/* Restart Simulation */}
              <button
                onClick={handleRestartSimulation}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg transition-all bg-[#181A21] text-ink-primary border border-edge hover:bg-[#262832]"
                title="Restart the current simulation"
              >
                Restart Simulation
              </button>
            </div>
          )}
        </div>

        {/* Main Two-panel Layout */}
        <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-[1fr_320px]">
          <ConversationPanel
            messages={displayMessages}
            isThinking={isThinking}
            onSendMessage={handleSendMessage}
            mode={session?.mode || 'manual'}
            disabled={isResolved || false}
            replayTranscript={replayTranscript}
            replayIndex={replayIndex}
            onJumpTo={handleJumpTo}
          />

          <CoachPanel
            intentData={displayIntent}
            knowledgeResults={displayKnowledge}
            coachingData={displayCoaching}
            escalationData={displayEscalation}
            loading={isThinking}
            onUseResponse={handleUseResponse}
          />
        </div>
      </div>

      {/* Bottom floating controls */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3">
        {isReplay && (
          <div
            className="flex items-center gap-1.5 rounded-xl border border-edge shadow-xl px-2 py-1.5"
            style={{ background: '#181A21' }}
          >
            {/* Restart */}
            <button
              onClick={handleReplayRestart}
              title="Restart"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-secondary hover:text-ink-primary hover:bg-surface-800 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            {/* Prev */}
            <button
              onClick={handleReplayPrev}
              disabled={replayIndex === 0}
              title="Previous"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-secondary hover:text-ink-primary hover:bg-surface-800 transition-colors disabled:opacity-30"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Play / Pause */}
            <button
              onClick={() => setIsPlaying(p => !p)}
              disabled={replayDone}
              title={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30"
              style={{ background: isPlaying ? '#A855F7' : '#262832', color: isPlaying ? '#0E0F13' : '#C4C6D0' }}
            >
              {isPlaying ? (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7L8 5z" />
                </svg>
              )}
            </button>

            {/* Next */}
            <button
              onClick={handleReplayNext}
              disabled={replayDone}
              title="Next"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-secondary hover:text-ink-primary hover:bg-surface-800 transition-colors disabled:opacity-30"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div className="w-px h-5 mx-1" style={{ background: '#262832' }} />

            {/* Counter */}
            <span className="text-xs font-mono text-ink-secondary tabular-nums px-1">
              {Math.min(replayIndex, replayTranscript.length)} / {replayTranscript.length}
            </span>

            <div className="w-px h-5 mx-1" style={{ background: '#262832' }} />

            {/* Speed toggle */}
            <button
              onClick={() => setReplaySpeed(s => s === '1x' ? '2x' : '1x')}
              title={`Speed: ${replaySpeed} (click to toggle)`}
              className="px-2.5 py-1 rounded-md text-xs font-semibold transition-colors"
              style={{
                background: replaySpeed === '2x' ? 'rgba(168,85,247,0.15)' : '#262832',
                color: replaySpeed === '2x' ? '#A855F7' : '#8B8D96',
              }}
            >
              {replaySpeed}
            </button>
          </div>
        )}

        <Button variant="secondary" size="sm" onClick={handleEndSession}>
          End session &amp; report
        </Button>
      </div>
    </ConsoleLayout>
  )
}
