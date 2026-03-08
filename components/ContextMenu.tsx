"use client"
import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Copy,
  Scissors,
  Clipboard,
  Trash2,
  Download,
  Upload,
} from 'lucide-react'

interface ContextMenuProps {
  x: number
  y: number
  onCopy: () => void
  onCut: () => void
  onPaste: () => void
  onDelete: () => void
  onExport: () => void
  onImport: () => void
  onClose: () => void
}

export default function ContextMenu({
  x,
  y,
  onCopy,
  onCut,
  onPaste,
  onDelete,
  onExport,
  onImport,
  onClose,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  return (
    <motion.div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-lg border border-gray-200 z-50 min-w-[200px] py-1"
      style={{ top: y, left: x }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.1 }}
    >
      <MenuItem icon={<Copy size={16} />} label="Copy" onClick={onCopy} />
      <MenuItem icon={<Scissors size={16} />} label="Cut" onClick={onCut} />
      <MenuItem icon={<Clipboard size={16} />} label="Paste" onClick={onPaste} />
      <div className="h-px bg-gray-200 my-1" />
      <MenuItem icon={<Trash2 size={16} />} label="Delete" onClick={onDelete} />
      <div className="h-px bg-gray-200 my-1" />
      <MenuItem icon={<Download size={16} />} label="Export" onClick={onExport} />
      <MenuItem icon={<Upload size={16} />} label="Import" onClick={onImport} />
    </motion.div>
  )
}

function MenuItem({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 text-gray-700 transition-colors text-sm"
    >
      <span className="text-gray-500">{icon}</span>
      {label}
    </button>
  )
}
