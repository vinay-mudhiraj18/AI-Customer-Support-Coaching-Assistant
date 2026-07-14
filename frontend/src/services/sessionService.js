import api from './api'
import axios from 'axios'
import { API_BASE_URL } from '@/utils/constants'

export const sessionService = {
  create: (payload) => api.post('/sessions', payload).then(r => r.data),
  list: (limit = 20, offset = 0) => api.get(`/sessions?limit=${limit}&offset=${offset}`).then(r => r.data),
  get: (sessionId) => api.get(`/sessions/${sessionId}`).then(r => r.data),
  update: (sessionId, payload) => api.patch(`/sessions/${sessionId}`, payload).then(r => r.data),
  close: (sessionId) => api.post(`/sessions/${sessionId}/close`).then(r => r.data),
  delete: (sessionId) => api.delete(`/sessions/${sessionId}`),
  deleteAll: () => api.delete('/sessions'),
  getMessages: (sessionId) => api.get(`/sessions/${sessionId}/messages`).then(r => r.data),
  clearMessages: (sessionId) => api.delete(`/sessions/${sessionId}/messages`),
  uploadReplayTranscript: (sessionId, messages) => api.post(`/sessions/${sessionId}/replay-transcript`, { messages }).then(r => r.data),
  parseTranscript: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return axios.post(`${API_BASE_URL}/transcripts/parse`, formData).then(r => r.data)
  },
}
