import api from './api'

export const knowledgeService = {
  list: () => api.get('/knowledge').then(r => r.data),
  upload: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/knowledge/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / e.total)),
    }).then(r => r.data)
  },
  delete: (fileId) => api.delete(`/knowledge/${fileId}`),
  search: (query, top_k = 4) => api.post('/knowledge/search', { query, top_k }).then(r => r.data),
}
