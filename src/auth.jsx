import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './lib/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined) // undefined = still checking
  useEffect(() => api.onUser(setUser), [])
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>
}
