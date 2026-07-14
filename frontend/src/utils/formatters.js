import { format, formatDistanceToNow } from 'date-fns'

export const formatTime = (date) =>
  format(new Date(date), 'HH:mm')

export const formatDate = (date) =>
  format(new Date(date), 'MMM d, yyyy')

export const formatRelative = (date) =>
  formatDistanceToNow(new Date(date), { addSuffix: true })

export const formatDuration = (seconds) => {
  if (!seconds) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

export const formatScore = (score) =>
  score != null ? score.toFixed(0) : '—'

export const formatPercent = (value) =>
  value != null ? `${Math.round(value * 100)}%` : '—'

export const getSentimentLabel = (score) => {
  if (score > 0.2) return 'positive'
  if (score < -0.2) return 'negative'
  return 'neutral'
}

export const getScoreGrade = (score) => {
  if (score >= 90) return 'A+'
  if (score >= 80) return 'A'
  if (score >= 70) return 'B'
  if (score >= 60) return 'C'
  if (score >= 50) return 'D'
  return 'F'
}

export const getScoreColor = (score) => {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

export const truncate = (text, max = 100) =>
  text?.length > max ? text.slice(0, max) + '...' : text

export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, ' ') : ''

export const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
