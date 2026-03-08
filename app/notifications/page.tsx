"use client"
import React from 'react'
import Link from 'next/link'
import { Bell, ArrowLeft } from 'lucide-react'

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/" className="btn-secondary inline-flex items-center gap-2">
          <ArrowLeft size={16} />
          Back
        </Link>
        <h1 className="text-xl font-semibold text-slate-800">Notifications</h1>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-subtle">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Bell size={20} />
        </div>
        <p className="text-sm font-medium text-slate-700">Notification center</p>
        <p className="mt-1 text-sm text-slate-500">
          Use the bell icon in the editor header to view and manage real-time notifications.
        </p>
      </div>
    </div>
  )
}
