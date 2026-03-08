"use client"
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  MoreHorizontal,
} from 'lucide-react'

interface FloatingToolbarProps {
  isBold: boolean
  isItalic: boolean
  isUnderline: boolean
  alignment: 'left' | 'center' | 'right'
  onToggleBold: () => void
  onToggleItalic: () => void
  onToggleUnderline: () => void
  onSetAlignment: (align: 'left' | 'center' | 'right') => void
}

export default function FloatingToolbar({
  isBold,
  isItalic,
  isUnderline,
  alignment,
  onToggleBold,
  onToggleItalic,
  onToggleUnderline,
  onSetAlignment,
}: FloatingToolbarProps) {
  const [showMore, setShowMore] = useState(false)

  const IconButton = ({
    icon: Icon,
    onClick,
    active,
    title,
  }: {
    icon: React.ElementType
    onClick: () => void
    active?: boolean
    title: string
  }) => (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`p-2 rounded transition-colors ${
        active
          ? 'bg-blue-100 text-blue-600'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
      title={title}
    >
      <Icon size={16} />
    </motion.button>
  )

  return (
    <motion.div
      className="fixed bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-0.5 bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      <IconButton
        icon={Bold}
        onClick={onToggleBold}
        active={isBold}
        title="Bold"
      />
      <IconButton
        icon={Italic}
        onClick={onToggleItalic}
        active={isItalic}
        title="Italic"
      />
      <IconButton
        icon={Underline}
        onClick={onToggleUnderline}
        active={isUnderline}
        title="Underline"
      />

      <div className="h-6 w-px bg-gray-200 mx-1" />

      <IconButton
        icon={AlignLeft}
        onClick={() => onSetAlignment('left')}
        active={alignment === 'left'}
        title="Align Left"
      />
      <IconButton
        icon={AlignCenter}
        onClick={() => onSetAlignment('center')}
        active={alignment === 'center'}
        title="Align Center"
      />
      <IconButton
        icon={AlignRight}
        onClick={() => onSetAlignment('right')}
        active={alignment === 'right'}
        title="Align Right"
      />

      <div className="h-6 w-px bg-gray-200 mx-1" />

      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowMore(!showMore)}
          className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
          title="More"
        >
          <MoreHorizontal size={16} />
        </motion.button>
        <AnimatePresence>
          {showMore && (
            <motion.div
              className="absolute bottom-full mb-2 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[160px]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                Font Size
              </button>
              <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                Text Color
              </button>
              <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                Background
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
