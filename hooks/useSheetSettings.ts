import { useCallback, useState } from 'react'
import { useAuth } from './useAuth'
import { doc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export function useSheetSettings() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Update sheet name
  const renameSheet = useCallback(
    async (sheetId: string, newName: string) => {
      if (!user?.uid) {
        setError('Not authenticated')
        return false
      }

      if (!newName.trim()) {
        setError('Sheet name cannot be empty')
        return false
      }

      setLoading(true)
      setError(null)

      try {
        const sheetRef = doc(db, 'sheets', sheetId)
        const sheetSnap = await getDoc(sheetRef)

        if (!sheetSnap.exists()) {
          throw new Error('Sheet not found')
        }

        const sheetData = sheetSnap.data()

        // Verify user is owner
        if (sheetData.ownerId !== user.uid && sheetData.createdBy !== user.uid) {
          throw new Error('You do not have permission to rename this sheet')
        }

        await updateDoc(sheetRef, {
          title: newName,
          updatedAt: new Date(),
        })

        return true
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to rename sheet'
        setError(errorMsg)
        console.error('Error renaming sheet:', err)
        return false
      } finally {
        setLoading(false)
      }
    },
    [user?.uid]
  )

  // Delete sheet
  const deleteSheet = useCallback(
    async (sheetId: string) => {
      if (!user?.uid) {
        setError('Not authenticated')
        return false
      }

      setLoading(true)
      setError(null)

      try {
        const sheetRef = doc(db, 'sheets', sheetId)
        const sheetSnap = await getDoc(sheetRef)

        if (!sheetSnap.exists()) {
          throw new Error('Sheet not found')
        }

        const sheetData = sheetSnap.data()

        // Verify user is owner
        if (sheetData.ownerId !== user.uid && sheetData.createdBy !== user.uid) {
          throw new Error('You do not have permission to delete this sheet')
        }

        await deleteDoc(sheetRef)

        return true
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to delete sheet'
        setError(errorMsg)
        console.error('Error deleting sheet:', err)
        return false
      } finally {
        setLoading(false)
      }
    },
    [user?.uid]
  )

  // Get sheet info
  const getSheetInfo = useCallback(
    async (sheetId: string) => {
      if (!user?.uid) {
        setError('Not authenticated')
        return null
      }

      try {
        const sheetRef = doc(db, 'sheets', sheetId)
        const sheetSnap = await getDoc(sheetRef)

        if (!sheetSnap.exists()) {
          throw new Error('Sheet not found')
        }

        return sheetSnap.data()
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to get sheet info'
        setError(errorMsg)
        console.error('Error getting sheet info:', err)
        return null
      }
    },
    [user?.uid]
  )

  return {
    renameSheet,
    deleteSheet,
    getSheetInfo,
    loading,
    error,
  }
}
