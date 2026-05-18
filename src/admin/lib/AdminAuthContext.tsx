import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ADMIN_TOKEN_STORAGE_KEY, fetchSession, loginAdmin, type AdminUser } from './adminApi'

type AdminAuthState = {
  token: string | null
  user: AdminUser | null
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated' | 'error'
  errorMessage: string | null
}

type AdminAuthContextValue = AdminAuthState & {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  clearError: () => void
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminAuthState>(() => {
    if (typeof window === 'undefined') {
      return { token: null, user: null, status: 'idle', errorMessage: null }
    }
    const token = window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)
    return {
      token,
      user: null,
      status: token ? 'loading' : 'unauthenticated',
      errorMessage: null,
    }
  })

  useEffect(() => {
    if (!state.token || state.user || state.status !== 'loading') return
    let cancelled = false

    fetchSession(state.token)
      .then((data) => {
        if (cancelled) return
        setState((prev) => ({ ...prev, user: data.user, status: 'authenticated' }))
      })
      .catch(() => {
        if (cancelled) return
        window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY)
        setState({ token: null, user: null, status: 'unauthenticated', errorMessage: 'Session expired. Please sign in again.' })
      })

    return () => {
      cancelled = true
    }
  }, [state.token, state.user, state.status])

  const login = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, status: 'loading', errorMessage: null }))
    try {
      const data = await loginAdmin(email, password)
      window.localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, data.token)
      setState({ token: data.token, user: data.user, status: 'authenticated', errorMessage: null })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed.'
      setState((prev) => ({ ...prev, status: 'error', errorMessage: message }))
      throw error
    }
  }, [])

  const logout = useCallback(() => {
    window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY)
    setState({ token: null, user: null, status: 'unauthenticated', errorMessage: null })
  }, [])

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, errorMessage: null, status: prev.token ? prev.status : 'unauthenticated' }))
  }, [])

  const value = useMemo<AdminAuthContextValue>(() => ({ ...state, login, logout, clearError }), [state, login, logout, clearError])

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider')
  return ctx
}
