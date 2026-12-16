import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile, UserRole } from '../types/database'

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: Profile | null
  role: UserRole | null
  isBanned: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signUp: (
    email: string,
    password: string,
    fullName: string,
    role?: 'client' | 'trainer',
    trainerId?: string
  ) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const lastFocusRefreshRef = useRef<number>(0)

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.error('[AuthContext] Error fetching profile:', error.message)
        return null
      }

      return data as Profile | null
    } catch (err) {
      console.error('[AuthContext] Unexpected error fetching profile:', err)
      return null
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null)
      return
    }
    const prof = await fetchProfile(user.id)
    setProfile(prof)
  }, [user, fetchProfile])

  useEffect(() => {
    let mounted = true

    // Check active session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return
      setSession(session)
      setUser(session?.user ?? null)

      if (session?.user) {
        const prof = await fetchProfile(session.user.id)
        if (mounted) setProfile(prof)
      } else {
        if (mounted) setProfile(null)
      }
      if (mounted) setLoading(false)
    }).catch((err) => {
      console.error('[AuthContext] getSession error:', err)
      if (mounted) setLoading(false)
    })

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return
      setSession(newSession)
      setUser(newSession?.user ?? null)

      if (newSession?.user) {
        const prof = await fetchProfile(newSession.user.id)
        if (mounted) setProfile(prof)
      } else {
        if (mounted) setProfile(null)
      }
      if (mounted) setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [fetchProfile])

  useEffect(() => {
    if (!user) return

    const handleFocus = () => {
      const now = Date.now()
      if (now - lastFocusRefreshRef.current < 30_000) return
      lastFocusRefreshRef.current = now
      void refreshProfile()
    }

    window.addEventListener('focus', handleFocus)
    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [user, refreshProfile])

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) return { error }
      return { error: null }
    } catch (err: unknown) {
      return { error: err as Error }
    }
  }

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: 'client' | 'trainer' = 'client',
    trainerId?: string
  ) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role,
            trainer_id: trainerId || null,
          },
        },
      })

      if (error) return { error }

      // Optionally insert/upsert initial profile record if trigger isn't in DB
      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').upsert([
          {
            id: data.user.id,
            full_name: fullName,
            role: role,
            trainer_id: trainerId || null,
          },
        ])
        if (profileError) {
          console.warn('[AuthContext] Profile upsert note:', profileError.message)
        }
      }

      return { error: null }
    } catch (err: unknown) {
      return { error: err as Error }
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
    setProfile(null)
  }

  const role = profile?.role || (user?.user_metadata?.role as UserRole) || (user ? 'client' : null)
  const isBanned = profile?.is_banned === true

  const value: AuthContextType = {
    user,
    session,
    profile,
    role,
    isBanned,
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

