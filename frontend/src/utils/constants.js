export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
export const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000'
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'AI-CSCA'

export const SESSION_MODES = {
  SIMULATOR: 'simulator',
  MANUAL: 'manual',
  REPLAY: 'replay',
}

export const CUSTOMER_PERSONAS = [
  { value: 'calm', label: 'Calm Customer', emoji: '😊', description: 'Friendly, patient, and cooperative' },
  { value: 'confused', label: 'Confused User', emoji: '😕', description: 'Unclear about product, asks many questions' },
  { value: 'impatient', label: 'Impatient Customer', emoji: '⏰', description: 'Wants quick resolution, short replies' },
  { value: 'frustrated', label: 'Frustrated Customer', emoji: '😤', description: 'Annoyed by the issue, losing patience' },
  { value: 'angry', label: 'Angry Customer', emoji: '😠', description: 'Highly frustrated, aggressive tone' },
  { value: 'business_customer', label: 'Business Customer', emoji: '💼', description: 'Professional, direct, expects high standards' },
]

export const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard']

export const SUPPORT_TOPICS = [
  'Password Reset',
  'Refund Request',
  'Payment Failure',
  'Delivery Delay',
  'Account Locked',
  'Product Issue',
]

export const ESCALATION_LEVELS = {
  low:      { color: 'text-emerald-400',  bg: 'bg-surface-900',  border: 'border-edge', label: 'Low Risk',     dot: '#4dab99' },
  medium:   { color: 'text-purple',       bg: 'bg-surface-900',  border: 'border-edge', label: 'Medium Risk',  dot: '#A855F7' },
  high:     { color: 'text-copper-400',   bg: 'bg-surface-900',  border: 'border-edge', label: 'High Risk',    dot: '#C97B4A' },
  critical: { color: 'text-copper-400',   bg: 'bg-black/40',     border: 'border-edge', label: 'Critical',     dot: '#C97B4A' },
}

export const SENTIMENT_COLORS = {
  positive: '#4dab99',
  neutral:  '#8B8D96',
  negative: '#C97B4A',
}

export const WS_MESSAGE_TYPES = {
  CONNECTED:      'connected',
  THINKING:       'thinking',
  COACHING_UPDATE:'coaching_update',
  MESSAGE_SAVED:  'message_saved',
  ERROR:          'error',
}
