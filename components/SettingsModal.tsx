"use client"
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, Trash2, AlertCircle } from 'lucide-react'
import { useSheetSettings } from '@/hooks/useSheetSettings'
import { useRouter } from 'next/navigation'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  sheetId: string
  sheetName: string
}

export default function SettingsModal({
  isOpen,
  onClose,
  sheetId,
  sheetName,
}: SettingsModalProps) {
  const router = useRouter()
  const { renameSheet, deleteSheet } = useSheetSettings()
  const [newName, setNewName] = React.useState(sheetName)
  const [isDarkMode, setIsDarkMode] = React.useState(false)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false)

  React.useEffect(() => {
    setNewName(sheetName)
  }, [sheetName, isOpen])

  const handleSaveName = async () => {
    if (!newName.trim()) {
      setError('Sheet name cannot be empty')
      return
    }

    if (newName === sheetName) {
      return
    }

    setIsSaving(true)
    setError(null)
    setSuccess(null)

    const success_result = await renameSheet(sheetId, newName)
    if (success_result) {
      setSuccess('Sheet renamed successfully')
      setTimeout(() => {
        setSuccess(null)
      }, 2000)
    } else {
      setError('Failed to rename sheet')
    }
    setIsSaving(false)
  }

  const handleDeleteSheet = async () => {
    setIsDeleting(true)
    setError(null)

    const success_result = await deleteSheet(sheetId)
    if (success_result) {
      // Redirect to dashboard
      router.push('/')
      onClose()
    } else {
      setError('Failed to delete sheet')
    }
    setIsDeleting(false)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-20 z-40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-lg shadow-lg border border-gray-200 z-50 p-6"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-start gap-2"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Success Message */}
            {success && (
              <motion.div
                className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                ✓ {success}
              </motion.div>
            )}

            {/* Sheet Name Settings */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sheet Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                  placeholder="Enter sheet name"
                />
                <motion.button
                  onClick={handleSaveName}
                  disabled={isSaving || newName === sheetName || !newName.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Save size={14} />
                  Save
                </motion.button>
              </div>
            </div>

            {/* Theme Settings */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Appearance
              </label>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Dark Mode</span>
                <motion.button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    isDarkMode ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.div
                    className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full"
                    animate={{ x: isDarkMode ? 24 : 0 }}
                  />
                </motion.button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                This setting is local to your browser
              </p>
            </div>

            {/* Collaborators Section */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Collaborators
              </label>
              <p className="text-sm text-gray-600 mb-3">
                View and manage collaborators in the Share panel
              </p>
              <motion.button
                onClick={onClose}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                whileHover={{ x: 2 }}
              >
                Go to Share Settings →
              </motion.button>
            </div>

            {/* Danger Zone - Delete Sheet */}
            <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm font-medium text-red-900 mb-3">Danger Zone</p>
              {!showDeleteConfirm ? (
                <motion.button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Trash2 size={14} />
                  Delete Sheet
                </motion.button>
              ) : (
                <motion.div
                  className="space-y-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <p className="text-sm text-red-900 font-medium">
                    Are you sure? This action cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <motion.button
                      onClick={handleDeleteSheet}
                      disabled={isDeleting}
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </motion.button>
                    <motion.button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 px-4 py-2 border border-red-300 text-red-700 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Cancel
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Close Button */}
            <motion.button
              onClick={onClose}
              className="w-full px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Close
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
