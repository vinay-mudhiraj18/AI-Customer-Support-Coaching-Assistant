import { createContext, useState, useEffect, useCallback } from 'react'
import { api } from '@/services/api'
import toast from 'react-hot-toast'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
      // We can fetch the user profile here in a real app, but for now we decode or just trust it.
      // We will parse the JWT payload to get user ID if needed, or rely on a /me endpoint.
      // Since we don't have a /me endpoint in this MVP, we'll just mock the user object.
      setUser({ authenticated: true })
    } else {
      localStorage.removeItem('token')
      setUser(null)
    }
    setLoading(false)
  }, [token])

  const login = async (email, password) => {
    try {
      const formData = new URLSearchParams()
      formData.append('username', email)
      formData.append('password', password)
      
      const res = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      setToken(res.data.access_token)
      setUser(res.data.user)
      return true
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to login')
      return false
    }
  }

  const register = async (fullName, email, password) => {
    try {
      const res = await api.post('/auth/register', {
        full_name: fullName,
        email,
        password
      })
      setToken(res.data.access_token)
      setUser(res.data.user)
      return true
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to register')
      return false
    }
  }

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
