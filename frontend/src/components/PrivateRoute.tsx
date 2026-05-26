import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
}

const PrivateRoute = ({ children }: Props) => {
  const { tokens, isLoading } = useAuth()

  if (isLoading) return <div>Loading...</div>
  if (!tokens) return <Navigate to='/login' replace />

  return <>{children}</>
}

export default PrivateRoute