"use client"
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, RotateCcw } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useSpreadsheetStore } from '@/store/appStore'

export default function VersionHistory({
  onRestore,
  onClose,
}: {
  onRestore: (version: Record<string, string>) => void
  onClose: () => void
}) {
  const { history } = useSpreadsheetStore()

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-20 z-40 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 flex flex-col border border-gray-200"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Clock className="text-gray-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Version History</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {history.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No version history yet</div>
          ) : (
            <AnimatePresence>
              {[...history].reverse().map((version, idx) => (
                <motion.div
                  key={`${version.timestamp}-${idx}`}
                  className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 border border-gray-200 group cursor-pointer transition-all"
                  whileHover={{ x: 4 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {formatDistanceToNow(new Date(version.timestamp), {
                        addSuffix: true,
                      })}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {Object.keys(version.cells).length} cells modified
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onRestore(version.cells)
                      onClose()
                    }}
                    className="opacity-0 group-hover:opacity-100 p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-all"
                    title="Restore this version"
                  >
                    <RotateCcw size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
