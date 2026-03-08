import { useCallback, useState } from 'react'
import { useAuth } from './useAuth'
import { doc, updateDoc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Permission } from '@/types/spreadsheet'

export interface ShareSettings {
  permissions: Record<string, Permission>
  sharedWith: Array<{
    email: string
    permission: Permission
    addedAt: number
  }>
}

export function useSharing() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Generate shareable link
  const generateShareLink = useCallback(
    (sheetId: string) => {
      return `${typeof window !== 'undefined' ? window.location.origin : ''}/editor/${sheetId}`
    },
    []
  )

  // Copy link to clipboard
  const copyLinkToClipboard = useCallback(async (sheetId: string) => {
    try {
      const link = generateShareLink(sheetId)
      await navigator.clipboard.writeText(link)
      return true
    } catch (err) {
      console.error('Failed to copy link:', err)
      return false
    }
  }, [generateShareLink])

  // Update sheet permissions
  const updatePermissions = useCallback(
    async (sheetId: string, userEmail: string, permission: Permission) => {
      if (!user?.uid) {
        setError('Not authenticated')
        return false
      }

      setLoading(true)
      setError(null)

      try {
        const sheetRef = doc(db, 'documents', sheetId)
        const sheetSnap = await getDoc(sheetRef)

        if (!sheetSnap.exists()) {
          throw new Error('Sheet not found')
        }

        const sheetData = sheetSnap.data()
        const permissions = sheetData.permissions || {}

        // Update permission for the user
        const updatedPermissions = {
          ...permissions,
          [userEmail]: permission,
        }

        // Track shared users
        const sharedWith = sheetData.sharedWith || []
        const existingShare = sharedWith.find((s: any) => s.email === userEmail)

        if (!existingShare) {
          sharedWith.push({
            email: userEmail,
            permission,
            addedAt: Date.now(),
          })
        } else {
          existingShare.permission = permission
        }

        await updateDoc(sheetRef, {
          permissions: updatedPermissions,
          sharedWith,
        })

        return true
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to update permissions'
        setError(errorMsg)
        console.error('Error updating permissions:', err)
        return false
      } finally {
        setLoading(false)
      }
    },
    [user?.uid]
  )

  // Remove user from shared sheet
  const removeSharedUser = useCallback(
    async (sheetId: string, userEmail: string) => {
      if (!user?.uid) {
        setError('Not authenticated')
        return false
      }

      setLoading(true)
      setError(null)

      try {
        const sheetRef = doc(db, 'documents', sheetId)
        const sheetSnap = await getDoc(sheetRef)

        if (!sheetSnap.exists()) {
          throw new Error('Sheet not found')
        }

        const sheetData = sheetSnap.data()
        const permissions = sheetData.permissions || {}
        const sharedWith = (sheetData.sharedWith || []).filter(
          (s: any) => s.email !== userEmail
        )

        const updatedPermissions = { ...permissions }
        delete updatedPermissions[userEmail]

        await updateDoc(sheetRef, {
          permissions: updatedPermissions,
          sharedWith,
        })

        return true
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to remove user'
        setError(errorMsg)
        console.error('Error removing shared user:', err)
        return false
      } finally {
        setLoading(false)
      }
    },
    [user?.uid]
  )

  const getShareSettings = useCallback(async (sheetId: string) => {
    try {
      const sheetRef = doc(db, 'documents', sheetId)
      const sheetSnap = await getDoc(sheetRef)
      if (!sheetSnap.exists()) {
        throw new Error('Sheet not found')
      }

      const data = sheetSnap.data() as Partial<ShareSettings>
      return {
        permissions: data.permissions || {},
        sharedWith: data.sharedWith || [],
      } as ShareSettings
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load share settings'
      setError(errorMsg)
      return null
    }
  }, [])

  return {
    generateShareLink,
    copyLinkToClipboard,
    updatePermissions,
    removeSharedUser,
    getShareSettings,
    loading,
    error,
  }
}
