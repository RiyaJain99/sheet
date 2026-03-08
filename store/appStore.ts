import { create } from 'zustand'

export type Theme = 'light' | 'dark'

interface AppState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  
  // Active collaborators
  activeUsers: Map<string, { displayName: string; color: string; editingCell?: string }>
  setActiveUsers: (users: Map<string, { displayName: string; color: string; editingCell?: string }>) => void
  updateActiveUser: (userId: string, data: { displayName?: string; color?: string; editingCell?: string }) => void
  removeActiveUser: (userId: string) => void
  
  // Undo/Redo
  canUndo: boolean
  canRedo: boolean
  setCanUndo: (val: boolean) => void
  setCanRedo: (val: boolean) => void
  
  // Version history
  showHistory: boolean
  setShowHistory: (val: boolean) => void
}

export const useAppStore = create<AppState>((set: (fn: (state: AppState) => Partial<AppState>) => void) => ({
  theme: 'light',
  setTheme: (theme: Theme) => set(() => ({ theme })),
  toggleTheme: () => set((state: AppState) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  
  activeUsers: new Map(),
  setActiveUsers: (users: Map<string, { displayName: string; color: string; editingCell?: string }>) => set(() => ({ activeUsers: users })),
  updateActiveUser: (userId: string, data: { displayName?: string; color?: string; editingCell?: string }) => set((state: AppState) => {
    const updated = new Map(state.activeUsers)
    const existing = updated.get(userId) || { displayName: '', color: '' }
    updated.set(userId, { ...existing, ...data })
    return { activeUsers: updated }
  }),
  removeActiveUser: (userId: string) => set((state: AppState) => {
    const updated = new Map(state.activeUsers)
    updated.delete(userId)
    return { activeUsers: updated }
  }),
  
  canUndo: false,
  canRedo: false,
  setCanUndo: (val: boolean) => set(() => ({ canUndo: val })),
  setCanRedo: (val: boolean) => set(() => ({ canRedo: val })),
  
  showHistory: false,
  setShowHistory: (val: boolean) => set(() => ({ showHistory: val })),
}))

// Spreadsheet-specific store
interface SpreadsheetState {
  selectedCell: string | null
  setSelectedCell: (cell: string | null) => void
  
  frozenRows: number
  frozenCols: number
  setFrozenRows: (count: number) => void
  setFrozenCols: (count: number) => void
  
  copiedCells: Map<string, string>
  setCopiedCells: (cells: Map<string, string>) => void
  
  history: Array<{ cells: Record<string, string>; timestamp: number }>
  addHistory: (cells: Record<string, string>) => void
  
  sortedBy: string | null
  setSortedBy: (col: string | null) => void
}

export const useSpreadsheetStore = create<SpreadsheetState>((set: (fn: (state: SpreadsheetState) => Partial<SpreadsheetState>) => void) => ({
  selectedCell: null,
  setSelectedCell: (cell: string | null) => set(() => ({ selectedCell: cell })),
  
  frozenRows: 0,
  frozenCols: 0,
  setFrozenRows: (count: number) => set(() => ({ frozenRows: count })),
  setFrozenCols: (count: number) => set(() => ({ frozenCols: count })),
  
  copiedCells: new Map(),
  setCopiedCells: (cells: Map<string, string>) => set(() => ({ copiedCells: cells })),
  
  history: [],
  addHistory: (cells: Record<string, string>) => set((state: SpreadsheetState) => ({
    history: [...state.history.slice(-50), { cells, timestamp: Date.now() }],
  })),
  
  sortedBy: null,
  setSortedBy: (col: string | null) => set(() => ({ sortedBy: col })),
}))

