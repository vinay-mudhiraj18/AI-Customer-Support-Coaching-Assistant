import axios from 'axios'
import { API_BASE_URL } from '@/utils/constants'
import toast from 'react-hot-toast'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor to inject token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.detail ||
      error.message ||
      'An unexpected error occurred.'

    // Don't toast on 404 (handled locally)
    if (error.response?.status !== 404) {
      const displayMessage = Array.isArray(message) 
        ? message[0]?.msg || 'Validation Error' 
        : (typeof message === 'object' ? JSON.stringify(message) : message)
      toast.error(displayMessage)
    }

    return Promise.reject(error)
  }
)

export { api }
export default api
