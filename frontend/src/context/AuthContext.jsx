import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '../services/api'
import { setAuth, clearAuth, getToken, getUser } from '../utils/helpers'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(getUser())
  const [loading, setLoading] = useState(!!getToken())

  // Verify token on mount
  useEffect(() => {
    if (!getToken()) { setLoading(false); return }
    authAPI.me()
      .then((res) => setUser(res.data))
      .catch(() => { clearAuth(); setUser(null) })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password })
    const { token, user: u } = res.data
    setAuth(token, u)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async (formData) => {
    const res = await authAPI.register(formData)
    const { token, user: u } = res.data
    setAuth(token, u)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const res = await authAPI.me()
    setUser(res.data)
    localStorage.setItem('user', JSON.stringify(res.data))
    return res.data
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}