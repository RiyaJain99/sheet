"use client"
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Copy, Check, Link as LinkIcon, Trash2 } from 'lucide-react'
import { useSharing } from '@/hooks/useSharing'
import { Permission } from '@/types/spreadsheet'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  sheetId: string
  sheetName: string
}

export default function ShareModal({ isOpen, onClose, sheetId, sheetName }: ShareModalProps) {
  const { generateShareLink, copyLinkToClipboard, updatePermissions, removeSharedUser, getShareSettings } =
    useSharing()
  const [copied, setCopied] = React.useState(false)
  const [email, setEmail] = React.useState('')
  const [permission, setPermission] = React.useState<Permission>('view')
  const [isAdding, setIsAdding] = React.useState(false)
  const [sharedUsers, setSharedUsers] = React.useState<
    Array<{ email: string; permission: Permission }>
  >([])
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!isOpen) return
    let isMounted = true

    const loadShareSettings = async () => {
      const settings = await getShareSettings(sheetId)
      if (!isMounted || !settings) return
      setSharedUsers(
        settings.sharedWith.map((u) => ({
          email: u.email,
          permission: u.permission,
        }))
      )
    }

    void loadShareSettings()

    return () => {
      isMounted = false
    }
  }, [isOpen, sheetId, getShareSettings])

  const shareLink = generateShareLink(sheetId)

  const handleCopyLink = async () => {
    const success = await copyLinkToClipboard(sheetId)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleAddUser = async () => {
    if (!email.trim()) {
      setError('Email cannot be empty')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email')
      return
    }

    setIsAdding(true)
    setError(null)

    const success = await updatePermissions(sheetId, email, permission)
    if (success) {
      // Add to local state
      const existingUser = sharedUsers.find((u) => u.email === email)
      if (existingUser) {
        setSharedUsers(
          sharedUsers.map((u) => (u.email === email ? { email, permission } : u))
        )
      } else {
        setSharedUsers([...sharedUsers, { email, permission }])
      }
      setEmail('')
      setPermission('view')
    } else {
      setError('Failed to share sheet')
    }
    setIsAdding(false)
  }

  const handleRemoveUser = async (userEmail: string) => {
    setError(null)
    const success = await removeSharedUser(sheetId, userEmail)
    if (success) {
      setSharedUsers(sharedUsers.filter((u) => u.email !== userEmail))
    } else {
      setError('Failed to remove user')
    }
  }

  const handlePermissionChange = async (userEmail: string, newPermission: Permission) => {
    const success = await updatePermissions(sheetId, userEmail, newPermission)
    if (success) {
      setSharedUsers(
        sharedUsers.map((u) => (u.email === userEmail ? { email: userEmail, permission: newPermission } : u))
      )
    } else {
      setError('Failed to update permission')
    }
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
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-lg shadow-lg border border-gray-200 z-50 p-6 max-h-screen overflow-y-auto"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Share "{sheetName}"</h2>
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
                className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {error}
              </motion.div>
            )}

            {/* Share Link Section */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-2">Share Link</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg">
                  <LinkIcon size={16} className="text-gray-500 flex-shrink-0" />
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="flex-1 bg-transparent outline-none text-sm text-gray-600 truncate"
                  />
                </div>
                <motion.button
                  onClick={handleCopyLink}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title={copied ? 'Copied!' : 'Copy link'}
                >
                  {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                </motion.button>
              </div>
              {copied && (
                <motion.p
                  className="text-sm text-green-600 mt-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  ✓ Link copied to clipboard
                </motion.p>
              )}
            </div>

            {/* Add User Section */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-700 mb-3">Add People</p>
              <div className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError(null)
                  }}
                  placeholder="Enter email address"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-500 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
                <div className="flex gap-2">
                  <select
                    value={permission}
                    onChange={(e) => setPermission(e.target.value as Permission)}
                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 bg-white"
                  >
                    <option value="view">Viewer</option>
                    <option value="edit">Editor</option>
                  </select>
                  <button
                    onClick={handleAddUser}
                    disabled={isAdding}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    {isAdding ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </div>
            </div>

            {/* Shared Users Section */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">
                People with access ({sharedUsers.length})
              </p>
              {sharedUsers.length === 0 ? (
                <p className="text-sm text-gray-500">No one else has access yet</p>
              ) : (
                <div className="space-y-2">
                  {sharedUsers.map((user) => (
                    <motion.div
                      key={user.email}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.email}</p>
                        <p className="text-xs text-gray-500 capitalize">{user.permission}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={user.permission}
                          onChange={(e) => handlePermissionChange(user.email, e.target.value as Permission)}
                          className="px-2 py-1 border border-gray-200 rounded text-xs outline-none focus:border-blue-400 bg-white"
                        >
                          <option value="view">Viewer</option>
                          <option value="edit">Editor</option>
                        </select>
                        <motion.button
                          onClick={() => handleRemoveUser(user.email)}
                          className="p-1 hover:bg-red-100 rounded transition-colors text-gray-600 hover:text-red-600"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Trash2 size={14} />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Close Button */}
            <motion.button
              onClick={onClose}
              className="w-full mt-6 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Done
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
