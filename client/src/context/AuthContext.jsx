import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from '../features/auth/services'

import { TOKEN_KEY } from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    function handleUnauthorized() {
      if (isMounted) {
        setUser(null)
      }
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)

    async function restoreSession() {
      const token = localStorage.getItem(TOKEN_KEY)

      if (!token) {
        if (isMounted) setLoading(false)
        return
      }

      try {
        const response = await getCurrentUser()

        if (isMounted) {
          setUser(response.user)
        }
      } catch {
        if (isMounted) {
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      isMounted = false
      window.removeEventListener(
        'auth:unauthorized',
        handleUnauthorized
      )
    }
  }, [])

  async function login(credentials) {
    const response = await loginUser(credentials)

    localStorage.setItem(TOKEN_KEY, response.token)
    setUser(response.user)

    return response.user
  }

  async function register(userData) {
    const response = await registerUser(userData)

    localStorage.setItem(TOKEN_KEY, response.token)
    setUser(response.user)

    return response.user
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}