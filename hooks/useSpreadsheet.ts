"use client"
import { useEffect, useState, useRef, useCallback } from 'react'
import { db, doc, updateDoc, serverTimestamp, setDoc } from '../lib/firebase'
import type { CellsMap, DocumentData, CellFormat, FormattingMap, FiltersMap, Permission } from '../types/spreadsheet'
import type { DocumentReference } from 'firebase/firestore'
import { onSnapshot as fbOnSnapshot } from 'firebase/firestore'
import { auth } from '../lib/firebase'

type UseSpreadsheetResult = {
  title: string
  cells: CellsMap
  formatting: FormattingMap
  frozenRows: number
  frozenCols: number
  filters: FiltersMap
  permissions: Record<string, Permission>
  ownerId: string
  updatedAt: number | null
  setCellValue: (key: string, value: string) => Promise<void>
  setCellFormatting: (key: string, format: CellFormat) => Promise<void>
  setFrozenRows: (count: number) => Promise<void>
  setFrozenCols: (count: number) => Promise<void>
  setColumnFilter: (column: string, filter: FiltersMap[string] | null) => Promise<void>
  clearCellContent: (key: string) => Promise<void>
  updatePermission: (userId: string, permission: Permission) => Promise<void>
  hasEditPermission: boolean
  saving: boolean
  savedAt: number | null
}

export function useSpreadsheet(docId: string | undefined, initialName?: string | null): UseSpreadsheetResult {
  const [title, setTitle] = useState<string>(initialName || 'Untitled')
  const [cells, setCells] = useState<CellsMap>({})
  const [formatting, setFormatting] = useState<FormattingMap>({})
  const [frozenRows, setFrozenRowsState] = useState<number>(0)
  const [frozenCols, setFrozenColsState] = useState<number>(0)
  const [filters, setFilters] = useState<FiltersMap>({})
  const [permissions, setPermissions] = useState<Record<string, Permission>>({})
  const [ownerId, setOwnerId] = useState<string>('')
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [hasEditPermission, setHasEditPermission] = useState(true)
  const unsubRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!docId) return
    const docRef = doc(db, 'documents', docId) as DocumentReference<DocumentData>
    const unsub = fbOnSnapshot(docRef, (snapshot: any) => {
      const data = snapshot.data() as DocumentData | undefined
      if (!data) return
      setTitle(data.title)
      setCells(data.cells ?? {})
      setFormatting(data.formatting ?? {})
      setFrozenRowsState(data.frozenRows ?? 0)
      setFrozenColsState(data.frozenCols ?? 0)
      setFilters(data.filters ?? {})
      setPermissions(data.permissions ?? {})
      setOwnerId(data.ownerId ?? '')
      setUpdatedAt(data.updatedAt && typeof (data.updatedAt as any).seconds === 'number' ? (data.updatedAt as any).seconds * 1000 : null)

      // Check edit permission
      const userId = auth.currentUser?.uid
      if (userId && data.permissions) {
        const perm = data.permissions[userId]
        setHasEditPermission(perm === 'edit' || userId === data.ownerId || !perm)
      } else {
        setHasEditPermission(true)
      }
    })
    unsubRef.current = unsub
    return () => {
      unsub()
      unsubRef.current = null
    }
  }, [docId])

  const saveToFirestore = useCallback(async (updates: Partial<DocumentData>) => {
    if (!docId) return
    setSaving(true)
    try {
      const docRef = doc(db, 'documents', docId)
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp()
      })
      setSavedAt(Date.now())
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
      setTimeout(() => setSavedAt(null), 2000)
    }
  }, [docId])

  const setCellValue = useCallback(async (key: string, value: string) => {
    if (!docId || !hasEditPermission) return
    setSaving(true)
    try {
      const docRef = doc(db, 'documents', docId)
      await updateDoc(docRef, {
        [`cells.${key}`]: value,
        updatedAt: serverTimestamp()
      } as any)
      setSavedAt(Date.now())
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
      setTimeout(() => setSavedAt(null), 2000)
    }
  }, [docId, hasEditPermission])

  const setCellFormatting = useCallback(async (key: string, format: CellFormat) => {
    if (!docId || !hasEditPermission) return
    const newFormatting = { ...formatting, [key]: format }
    await saveToFirestore({ formatting: newFormatting } as any)
  }, [docId, formatting, hasEditPermission, saveToFirestore])

  const setFrozenRows = useCallback(async (count: number) => {
    if (!docId || !hasEditPermission) return
    await saveToFirestore({ frozenRows: count } as any)
  }, [docId, hasEditPermission, saveToFirestore])

  const setFrozenCols = useCallback(async (count: number) => {
    if (!docId || !hasEditPermission) return
    await saveToFirestore({ frozenCols: count } as any)
  }, [docId, hasEditPermission, saveToFirestore])

  const setColumnFilter = useCallback(async (column: string, filter: FiltersMap[string] | null) => {
    if (!docId || !hasEditPermission) return
    const newFilters = { ...filters }
    if (filter) {
      newFilters[column] = filter
    } else {
      delete newFilters[column]
    }
    await saveToFirestore({ filters: newFilters } as any)
  }, [docId, filters, hasEditPermission, saveToFirestore])

  const clearCellContent = useCallback(async (key: string) => {
    if (!docId || !hasEditPermission) return
    const newCells = { ...cells, [key]: '' }
    await saveToFirestore({ cells: newCells } as any)
  }, [docId, cells, hasEditPermission, saveToFirestore])

  const updatePermission = useCallback(async (userId: string, permission: Permission) => {
    if (!docId) return
    const newPerms = { ...permissions, [userId]: permission }
    await saveToFirestore({ permissions: newPerms } as any)
  }, [docId, permissions, saveToFirestore])

  return { 
    title, 
    cells, 
    formatting,
    frozenRows,
    frozenCols,
    filters,
    permissions,
    ownerId,
    updatedAt,
    setCellValue,
    setCellFormatting,
    setFrozenRows,
    setFrozenCols,
    setColumnFilter,
    clearCellContent,
    updatePermission,
    hasEditPermission,
    saving, 
    savedAt 
  }
}

// Helper function to create a new sheet with proper defaults
export async function createSheet(title: string, userId: string, userName: string) {
  // Generate a simple unique ID without uuid dependency
  const sheetId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  
  const docRef = doc(db, 'documents', sheetId)
  await setDoc(docRef, {
    title,
    createdBy: userName,
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    cells: {},
    formatting: {},
    frozenRows: 0,
    frozenCols: 0,
    filters: {},
    permissions: {},
    ownerId: userId
  })
  
  return sheetId
}

