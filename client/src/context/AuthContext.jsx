import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getMe, login as loginRequest, logout as logoutRequest, signup as signupRequest } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [company, setCompany] = useState(null)
  const [theme, setTheme] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMe()
      .then(({ data }) => {
        setUser(data.data.user)
        setCompany(data.data.company)
        setTheme(data.data.theme)
      })
      .catch(() => {
        setUser(null)
        setCompany(null)
        setTheme(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = async (payload) => {
    const { data } = await loginRequest(payload)
    setUser(data.data.user)
    setCompany(data.data.company)
    setTheme(data.data.theme)
    return data
  }

  const signup = async (payload) => {
    const { data } = await signupRequest(payload)
    setUser(data.data.user)
    setCompany(data.data.company)
    setTheme(data.data.theme)
    return data
  }

  const logout = async () => {
    await logoutRequest()
    setUser(null)
    setCompany(null)
    setTheme(null)
  }

  const value = useMemo(() => ({ user, company, theme, setTheme, loading, login, signup, logout }),
    [user, company, theme, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
