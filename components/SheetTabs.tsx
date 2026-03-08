"use client"
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X } from 'lucide-react'

interface Sheet {
  id: string
  name: string
  color: string
}

interface SheetTabsProps {
  sheets: Sheet[]
  activeSheetId: string
  onSelectSheet: (id: string) => void
  onAddSheet: () => void
  onRenameSheet?: (id: string, name: string) => void
  onDeleteSheet?: (id: string) => void
}

export default function SheetTabs({
  sheets,
  activeSheetId,
  onSelectSheet,
  onAddSheet,
  onRenameSheet,
  onDeleteSheet,
}: SheetTabsProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const handleRename = (id: string) => {
    if (editName.trim() && onRenameSheet) {
      onRenameSheet(id, editName)
    }
    setEditingId(null)
    setEditName('')
  }

  return (
    <div className="flex items-center gap-1 bg-white border-b border-gray-200 overflow-x-auto px-4 py-2">
      <AnimatePresence>
        {sheets.map((sheet) => (
          <motion.div
            key={sheet.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className={`flex items-center gap-2 px-4 py-2 rounded-t-lg cursor-pointer transition-all border-b-2 ${
              activeSheetId === sheet.id
                ? 'bg-white border-blue-600 text-gray-900 font-medium'
                : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'
            }`}
            onClick={() => onSelectSheet(sheet.id)}
            onDoubleClick={() => {
              setEditingId(sheet.id)
              setEditName(sheet.name)
            }}
          >
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: sheet.color }}
            />

            {editingId === sheet.id ? (
              <input
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={() => handleRename(sheet.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename(sheet.id)
                  if (e.key === 'Escape') setEditingId(null)
                }}
                className="px-2 py-1 rounded bg-white border border-blue-400 outline-none text-sm w-24 text-gray-900"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className="text-sm max-w-[100px] truncate">{sheet.name}</span>
            )}

            {activeSheetId === sheet.id && onDeleteSheet && sheets.length > 1 && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteSheet(sheet.id)
                }}
                className="p-0.5 hover:bg-gray-200 text-gray-600 rounded transition-colors"
                title="Delete sheet"
              >
                <X size={14} />
              </motion.button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onAddSheet}
        className="p-2 ml-1 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
        title="Add new sheet"
      >
        <Plus size={18} />
      </motion.button>
    </div>
  )
}
