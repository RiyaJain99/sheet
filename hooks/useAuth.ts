import { useEffect, useState } from 'react'
import type { User } from 'firebase/auth'
import { getCurrentUser } from '@/lib/firebase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = getCurrentUser(
      (authUser) => {
        setUser(authUser)
        setLoading(false)
      },
    )
    setError(null)

    return () => unsubscribe?.()
  }, [])

  return { user, loading, error }
}
