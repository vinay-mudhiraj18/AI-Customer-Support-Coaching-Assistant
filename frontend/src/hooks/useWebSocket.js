import { useEffect, useRef, useCallback, useState } from 'react'
import { WS_BASE_URL, WS_MESSAGE_TYPES } from '@/utils/constants'
import { useCoachingContext } from '@/context/CoachingContext'

export function useWebSocket(sessionId) {
  const ws = useRef(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState(null)
  const { updateCoaching, setThinking, addMessage } = useCoachingContext()
  const reconnectTimer = useRef(null)
  const shouldReconnect = useRef(true)

  const connect = useCallback(() => {
    if (!sessionId) return
    const token = localStorage.getItem('token')
    const url = `${WS_BASE_URL}/ws/coaching/${sessionId}${token ? `?token=${token}` : ''}`

    ws.current = new WebSocket(url)

    ws.current.onopen = () => {
      setConnected(true)
      setError(null)
      console.log('[WS] Connected to', url)
    }

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        switch (data.type) {
          case WS_MESSAGE_TYPES.CONNECTED:
            setConnected(true)
            break
          case WS_MESSAGE_TYPES.THINKING:
            setThinking(true, data.stage || 'analyzing')
            break
          case WS_MESSAGE_TYPES.COACHING_UPDATE:
            updateCoaching(data)
            break
          case 'simulator_message':
            addMessage({ role: 'customer', content: data.message })
            break
          case WS_MESSAGE_TYPES.ERROR:
            setError(data.error)
            setThinking(false)
            break
          default:
            break
        }
      } catch (e) {
        console.error('[WS] Failed to parse message', e)
      }
    }

    ws.current.onclose = (event) => {
      setConnected(false)
      console.log('[WS] Disconnected', event.code)
      if (shouldReconnect.current && event.code !== 1000) {
        reconnectTimer.current = setTimeout(connect, 3000)
      }
    }

    ws.current.onerror = (e) => {
      setError('WebSocket connection failed.')
      console.error('[WS] Error', e)
    }
  }, [sessionId, updateCoaching, setThinking])

  useEffect(() => {
    shouldReconnect.current = true
    connect()
    return () => {
      shouldReconnect.current = false
      clearTimeout(reconnectTimer.current)
      ws.current?.close(1000, 'Component unmounted')
    }
  }, [connect])

  const reconnect = useCallback(() => {
    console.log('[WS] Reconnecting WebSocket...')
    ws.current?.close(1000, 'User triggered reconnect')
    connect()
  }, [connect])

  const sendMessage = useCallback((role, content, requestSimulator = false) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      setError('Not connected. Please wait...')
      return false
    }
    ws.current.send(JSON.stringify({
      session_id: sessionId,
      role,
      content,
      request_simulator: requestSimulator,
    }))

    // Add message to local state immediately for instant UI feedback
    if (content) {
      addMessage({ role, content })
    }
    return true
  }, [sessionId, addMessage])

  return { connected, error, sendMessage, reconnect }
}
