import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { AuthTokens, User } from '../types'
import axios from 'axios'

interface AuthContextType {
  user: User | null
  tokens: AuthTokens | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [tokens, setTokens] = useState<AuthTokens | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const access = localStorage.getItem('access')
    const refresh = localStorage.getItem('refresh')
    if (access && refresh) {
      setTokens({ access, refresh })
    }
    setIsLoading(false)
  }, [])

  const login = async (username: string, password: string) => {
    const response = await axios.post('http://localhost:8000/api/token/', {
      username,
      password,
    })
    const data: AuthTokens = response.data
    localStorage.setItem('access', data.access)
    localStorage.setItem('refresh', data.refresh)
    setTokens(data)
  }

  const logout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setTokens(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, tokens, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}