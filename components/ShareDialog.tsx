"use client"
import React, { useState, useRef, useEffect } from 'react'
import { Copy, Link, Check, Users, Eye, Edit, X } from 'lucide-react'
import type { Permission } from '../types/spreadsheet'

type Props = {
  isOpen: boolean
  sheetId: string
  sheetTitle: string
  permissions: Record<string, Permission>
  onClose: () => void
  onUpdatePermission: (userId: string, permission: Permission) => void
}

export default function ShareDialog({ 
  isOpen, 
  sheetId, 
  sheetTitle,
  permissions, 
  onClose,
  onUpdatePermission 
}: Props) {
  const [copied, setCopied] = useState(false)
  const [email, setEmail] = useState('')
  const [sharePermission, setSharePermission] = useState<Permission>('edit')
  const inputRef = useRef<HTMLInputElement>(null)

  const shareLink = typeof window !== 'undefined' 
    ? `${window.location.origin}/editor/${sheetId}`
    : `/editor/${sheetId}`

  useEffect(() => {
    if (isOpen) {
      setCopied(false)
      setEmail('')
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleInvite = () => {
    if (!email.trim()) return
    alert(`Invitation sent to ${email} with ${sharePermission} access`)
    setEmail('')
  }

  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Share "{sheetTitle}"</h2>
            <p className="text-sm text-slate-500">Invite people to collaborate on this sheet</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-slate-400" />
          </button>
        </div>
        
        {/* Share Link Section */}
        <div className="mb-6">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
            Share link
          </label>
          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg">
              <Link size={16} className="text-slate-400 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={shareLink}
                readOnly
                className="flex-1 bg-transparent text-sm text-slate-700 outline-none truncate font-mono"
              />
            </div>
            <button
              onClick={handleCopy}
              className="btn-primary px-4 flex items-center gap-1.5"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Invite by Email Section */}
        <div className="mb-6">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
            Invite by email
          </label>
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className="input flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleInvite()
              }}
            />
            <select
              value={sharePermission}
              onChange={(e) => setSharePermission(e.target.value as Permission)}
              className="input w-28"
            >
              <option value="view">Can view</option>
              <option value="edit">Can edit</option>
            </select>
            <button
              onClick={handleInvite}
              className="btn-primary"
            >
              Invite
            </button>
          </div>
        </div>

        {/* People with Access */}
        {Object.keys(permissions).length > 0 && (
          <div className="mb-6">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1">
              <Users size={12} />
              People with access
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {Object.entries(permissions).map(([userId, permission]) => (
                <div 
                  key={userId}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                      {userId.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{userId}</p>
                      <p className="text-xs text-slate-500">{permission === 'view' ? 'Can view' : 'Can edit'}</p>
                    </div>
                  </div>
                  <select
                    value={permission}
                    onChange={(e) => onUpdatePermission(userId, e.target.value as Permission)}
                    className="text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-600"
                  >
                    <option value="view">Viewer</option>
                    <option value="edit">Editor</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button onClick={onClose} className="btn-secondary">
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

