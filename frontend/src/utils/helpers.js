import { clsx } from 'clsx'

/** Merge Tailwind class names conditionally */
export const cn = (...args) => clsx(...args)

/** Generate a random ID */
export const uid = () => Math.random().toString(36).slice(2, 9)

/** Deep clone a plain object */
export const deepClone = (obj) => JSON.parse(JSON.stringify(obj))

/** Debounce a function */
export const debounce = (fn, delay) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

/** Clamp a value between min and max */
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

/** Map escalation risk (0–1) to a level string */
export const getRiskLevel = (risk) => {
  if (risk >= 0.8) return 'critical'
  if (risk >= 0.6) return 'high'
  if (risk >= 0.3) return 'medium'
  return 'low'
}

/** Map frustration (0-10) to a color class */
export const getFrustrationColor = (level) => {
  if (level >= 8) return 'text-red-400'
  if (level >= 5) return 'text-orange-400'
  if (level >= 3) return 'text-yellow-400'
  return 'text-emerald-400'
}

/** Get sentiment color class */
export const getSentimentColor = (score) => {
  if (score > 0.2) return 'text-emerald-400'
  if (score < -0.2) return 'text-red-400'
  return 'text-slate-400'
}

/** Scroll element to bottom */
export const scrollToBottom = (ref) => {
  if (ref?.current) {
    ref.current.scrollTop = ref.current.scrollHeight
  }
}

/** Copy text to clipboard */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
