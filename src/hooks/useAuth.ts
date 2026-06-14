import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAppStore } from '../store/useAppStore'
import type { User } from '../types'

const DEMO_USER: User = {
  id: 'demo-user-001',
  email: 'demo@fluix.ai',
  full_name: 'Demo Student',
  created_at: new Date().toISOString(),
}

const DEMO_KEY = 'fluix-demo-mode'

export function useAuth() {
  const { user, setUser } = useAppStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check demo mode first
    if (localStorage.getItem(DEMO_KEY) === 'true') {
      setUser(DEMO_USER)
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          full_name: session.user.user_metadata?.full_name,
          created_at: session.user.created_at,
        })
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          full_name: session.user.user_metadata?.full_name,
          created_at: session.user.created_at,
        })
      } else if (localStorage.getItem(DEMO_KEY) !== 'true') {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [setUser])

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    return { data, error }
  }

  const signInDemo = () => {
    localStorage.setItem(DEMO_KEY, 'true')
    setUser(DEMO_USER)
  }

  const signOut = async () => {
    localStorage.removeItem(DEMO_KEY)
    await supabase.auth.signOut()
    setUser(null)
  }

  return { user, loading, signUp, signIn, signInDemo, signOut }
}
