"use client"
import React from 'react'
import type { PresenceUser } from '../types/spreadsheet'

type Props = {
  users: PresenceUser[]
  maxVisible?: number
}

const presenceColors = [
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

function getPresenceColor(userId: string): string {
  const index = userId.charCodeAt(0) % presenceColors.length
  return presenceColors[index]
}

export default function PresenceIndicator({ users, maxVisible = 4 }: Props) {
  const visibleUsers = users.slice(0, maxVisible)
  const overflowCount = users.length - maxVisible

  if (users.length === 0) return null

  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {visibleUsers.map((user) => (
          <div
            key={user.userId}
            className={`
              relative w-8 h-8 rounded-full border-2 border-white shadow-sm
              ${getPresenceColor(user.userId)}
              flex items-center justify-center text-white text-xs font-semibold
            `}
            title={user.displayName}
          >
            {user.displayName.charAt(0).toUpperCase()}
            {/* Online indicator */}
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
        ))}
        {overflowCount > 0 && (
          <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 shadow-sm flex items-center justify-center text-slate-600 text-xs font-medium">
            +{overflowCount}
          </div>
        )}
      </div>
    </div>
  )
}

