"use client"
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, X } from 'lucide-react'
import { useAppStore } from '@/store/appStore'

export default function CollaboratorsPanel({ onClose }: { onClose: () => void }) {
  const { activeUsers } = useAppStore()
  const usersList = Array.from(activeUsers.values())

  return (
    <motion.div
      className="fixed inset-0 bg-black bg-opacity-20 z-40 flex items-end justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white w-full max-w-sm max-h-96 rounded-l-lg shadow-lg flex flex-col border-l border-gray-200"
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Users className="text-gray-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">
              Collaborators
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {usersList.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No active collaborators</div>
          ) : (
            <AnimatePresence>
              {usersList.map((user, idx) => (
                <motion.div
                  key={`${user.displayName}-${idx}`}
                  className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">
                      {user.displayName}
                    </p>
                    {user.editingCell && (
                      <p className="text-xs text-gray-600">
                        Editing {user.editingCell}
                      </p>
                    )}
                  </div>
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: user.color }}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
