"use client"
import React from 'react'
import Link from 'next/link'
import {
  FileSpreadsheet,
  Share2,
  LogOut,
  ChevronDown,
  LogIn,
  Settings,
  Bell,
  UserCircle2,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { signInWithGoogle, signOut } from '@/lib/firebase'
import NotificationsDropdown from './NotificationsDropdown'
import ShareModal from './ShareModal'
import SettingsModal from './SettingsModal'

interface NavbarProps {
  sheetName: string
  sheetId?: string
}

const avatarColors = [
  'bg-rose-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-teal-500',
  'bg-cyan-500',
  'bg-sky-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-violet-500',
  'bg-fuchsia-500',
  'bg-pink-500',
]

function getAvatarColor(userId: string): string {
  const index = userId.charCodeAt(0) % avatarColors.length
  return avatarColors[index]
}

function IconWithTooltip({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="relative group">
      {children}
      <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
        {label}
      </span>
    </div>
  )
}

export default function Navbar({ sheetName, sheetId = '' }: NavbarProps) {
  const { user, loading } = useAuth()
  const [showUserMenu, setShowUserMenu] = React.useState(false)
  const [showShareModal, setShowShareModal] = React.useState(false)
  const [showSettingsModal, setShowSettingsModal] = React.useState(false)
  const [authError, setAuthError] = React.useState<string | null>(null)

  const canUseSheetActions = Boolean(user && sheetId)

  const handleSignOut = async () => {
    try {
      setAuthError(null)
      await signOut()
      setShowUserMenu(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign out failed'
      setAuthError(message)
      console.error('Sign out failed:', error)
    }
  }

  const handleSignIn = async () => {
    try {
      setAuthError(null)
      await signInWithGoogle()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign in failed'
      setAuthError(message)
      console.error('Sign in failed:', error)
    }
  }

  const avatarColor = user?.uid ? getAvatarColor(user.uid) : 'bg-slate-500'

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 h-14 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm">
                <FileSpreadsheet size={18} className="text-white" />
              </div>
              <span className="hidden text-lg font-bold text-slate-800 sm:inline">SheetFlow</span>
            </Link>

            {sheetName && (
              <>
                <div className="hidden h-5 w-px bg-slate-200 sm:block" />
                <h1 className="truncate text-sm font-medium text-slate-700">{sheetName}</h1>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <IconWithTooltip label={canUseSheetActions ? 'Share' : 'Sign in to share'}>
              <button
                type="button"
                onClick={() => {
                  if (canUseSheetActions) {
                    setShowShareModal(true)
                  } else {
                    void handleSignIn()
                  }
                }}
                className="icon-btn flex items-center gap-1.5 px-2.5 sm:px-3"
                aria-label="Share"
                title={canUseSheetActions ? 'Share' : 'Sign in to share'}
              >
                <Share2 size={16} />
                <span className="hidden text-sm font-medium md:inline">Share</span>
              </button>
            </IconWithTooltip>

            <IconWithTooltip label={user ? 'Notifications' : 'Sign in to view notifications'}>
              {user ? (
                <NotificationsDropdown />
              ) : (
                <button
                  type="button"
                  disabled
                  className="icon-btn"
                  aria-label="Notifications"
                  title="Sign in to view notifications"
                >
                  <Bell size={18} />
                </button>
              )}
            </IconWithTooltip>

            <IconWithTooltip label={canUseSheetActions ? 'Settings' : 'Sign in to open settings'}>
              <button
                type="button"
                onClick={() => {
                  if (canUseSheetActions) {
                    setShowSettingsModal(true)
                  } else {
                    void handleSignIn()
                  }
                }}
                className="icon-btn"
                aria-label="Settings"
                title={canUseSheetActions ? 'Settings' : 'Sign in to open settings'}
              >
                <Settings size={18} />
              </button>
            </IconWithTooltip>

            {!loading && !user && (
              <IconWithTooltip label="Profile / Sign in">
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="icon-btn ml-1 flex items-center gap-1.5 bg-blue-600 px-3 text-white hover:bg-blue-700 hover:text-white"
                  aria-label="Profile"
                  title="Sign in"
                >
                  <UserCircle2 size={16} />
                  <LogIn size={14} className="hidden sm:block" />
                </button>
              </IconWithTooltip>
            )}

            {user && (
              <div className="relative ml-1">
                <IconWithTooltip label="Profile">
                  <button
                    onClick={() => setShowUserMenu((prev) => !prev)}
                    className="flex items-center gap-1.5 rounded-lg p-1 transition-colors hover:bg-slate-100"
                    aria-label="Profile"
                    title="Profile"
                  >
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm ${avatarColor}`}>
                      {user?.displayName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <ChevronDown size={14} className="text-slate-500" />
                  </button>
                </IconWithTooltip>

                {showUserMenu && (
                  <div className="dropdown-menu" onMouseLeave={() => setShowUserMenu(false)}>
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="font-semibold text-slate-800">{user?.displayName || 'User'}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{user?.email}</p>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="dropdown-item flex w-full items-center gap-2 text-slate-600"
                    >
                      <LogOut size={14} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {authError && (
        <div className="fixed right-4 top-16 z-[60] max-w-sm rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 shadow-sm">
          {authError}
        </div>
      )}

      {sheetId && (
        <>
          <ShareModal
            isOpen={showShareModal}
            onClose={() => setShowShareModal(false)}
            sheetId={sheetId}
            sheetName={sheetName}
          />
          <SettingsModal
            isOpen={showSettingsModal}
            onClose={() => setShowSettingsModal(false)}
            sheetId={sheetId}
            sheetName={sheetName}
          />
        </>
      )}
    </>
  )
}
