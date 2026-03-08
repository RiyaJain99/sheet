"use client"
import Link from 'next/link'
import React from 'react'
import type { DocumentData } from '../types/spreadsheet'
import { FileSpreadsheet, Clock, MoreHorizontal } from 'lucide-react'

type Props = {
  id: string
  data: DocumentData
}

const cardGradients = [
  'from-blue-500/10 to-indigo-500/10',
  'from-emerald-500/10 to-teal-500/10',
  'from-orange-500/10 to-amber-500/10',
  'from-violet-500/10 to-fuchsia-500/10',
  'from-rose-500/10 to-pink-500/10',
  'from-cyan-500/10 to-sky-500/10',
]

function getCardGradient(id: string): string {
  const index = id.charCodeAt(0) % cardGradients.length
  return cardGradients[index]
}

export default function DocumentCard({ id, data }: Props) {
  const updated = data.updatedAt && typeof (data.updatedAt as unknown as { seconds: number }).seconds === 'number' 
    ? new Date((data.updatedAt as unknown as { seconds: number }).seconds * 1000) 
    : null
  const timeAgo = updated ? getTimeAgo(updated) : '—'
  const gradient = getCardGradient(id)
  
  return (
    <Link href={`/editor/${id}`}>
      <div className="card group p-4 hover:border-primary-200 hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden relative">
        {/* Gradient background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
        
        <div className="relative">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
              <FileSpreadsheet size={20} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-800 truncate group-hover:text-primary-600 transition-colors">
                {data.title}
              </h3>
              <p className="text-xs text-slate-500">by {data.createdBy}</p>
            </div>
            <button 
              className="p-1 hover:bg-slate-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.preventDefault()
              }}
            >
              <MoreHorizontal size={16} className="text-slate-400" />
            </button>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Clock size={12} />
              <span>{timeAgo}</span>
            </div>
            <span className="badge badge-primary">Edit</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

function getTimeAgo(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

