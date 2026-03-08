"use client"
import React, { useState, useEffect, useRef } from 'react'
import { X, FileSpreadsheet } from 'lucide-react'

type Props = {
  isOpen: boolean
  title: string
  onClose: () => void
  onSave: (newTitle: string) => void
}

export default function RenameDialog({ isOpen, title, onClose, onSave }: Props) {
  const [value, setValue] = useState(title)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setValue(title)
      setTimeout(() => inputRef.current?.select(), 50)
    }
  }, [isOpen, title])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim()) {
      onSave(value.trim())
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-content max-w-sm" 
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <FileSpreadsheet size={20} className="text-white" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Rename Sheet</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={18} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="input mb-5"
            placeholder="Enter sheet name"
            autoFocus
          />
          <div className="flex gap-3 justify-end">
            <button 
              type="button" 
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={!value.trim()}
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

