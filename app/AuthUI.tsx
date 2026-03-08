"use client"
import React, { useEffect, useState } from 'react'
import { signInWithGoogle, signOut, getCurrentUser, isConfigured } from '../lib/firebase'
import type { User } from 'firebase/auth'

export default function AuthUI() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = getCurrentUser((u) => {
      setUser(u)
      setLoading(false)
    })
    return () => unsubscribe?.()
  }, [])

  const handleSignIn = async () => {
    try {
      setError(null)
      await signInWithGoogle()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to sign in'
      setError(message)
      console.error('Sign in failed:', err)
    }
  }

  const handleSignOut = async () => {
    try {
      setError(null)
      await signOut()
      setUser(null)
    } catch (err) {
      console.error('Sign out failed:', err)
    }
  }

  if (loading) return <div className="text-sm text-text-muted">Loading...</div>

  return (
    <div className="flex items-center gap-3">
      {user ? (
        <>
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-text">{user.displayName || 'User'}</p>
            <p className="text-xs text-text-muted">{user.email}</p>
          </div>
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'User'}
              className="w-8 h-8 rounded-full border border-border"
            />
          ) : (
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-medium">
              {user.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
          )}
          <button className="btn-secondary text-sm" onClick={() => void handleSignOut()}>
            Sign out
          </button>
        </>
      ) : (
        <div className="flex items-center gap-2">
          {error && (
            <div className="px-3 py-1.5 bg-red-50 border border-red-200 rounded text-xs text-red-700 max-w-xs">
              {error}
            </div>
          )}
          {!isConfigured && !error && (
            <div className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded text-xs text-amber-700 max-w-xs">
              Firebase env vars missing. See FIREBASE_SETUP.md.
            </div>
          )}
          <button
            onClick={() => void handleSignIn()}
            disabled={!isConfigured}
            className={isConfigured ? 'btn-primary text-sm' : 'btn-secondary text-sm opacity-50 cursor-not-allowed'}
          >
            {isConfigured ? 'Sign in' : 'Configure Firebase'}
          </button>
        </div>
      )}
    </div>
  )
}
