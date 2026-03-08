import { useState, useCallback } from 'react'

export interface SelectionRange {
  startCol: string
  endCol: string
  startRow: number
  endRow: number
}

export interface SelectionState {
  range: SelectionRange | null
  isDragging: boolean
}

export function useSelectionRange() {
  const [selection, setSelection] = useState<SelectionState>({
    range: null,
    isDragging: false,
  })

  // Parse cell key like "A1" into col and row
  const parseCell = useCallback((cellKey: string): { col: string; row: number } => {
    const match = cellKey.match(/^([A-Z]+)(\d+)$/)
    if (!match) return { col: 'A', row: 1 }
    return { col: match[1], row: Number(match[2]) }
  }, [])

  // Convert col letter to index
  const colToIndex = useCallback((col: string): number => {
    let index = 0
    for (let i = 0; i < col.length; i++) {
      index = index * 26 + (col.charCodeAt(i) - 64)
    }
    return index - 1
  }, [])

  // Convert index to col letter
  const indexToCol = useCallback((index: number): string => {
    let col = ''
    let x = index + 1
    while (x > 0) {
      const rem = (x - 1) % 26
      col = String.fromCharCode(65 + rem) + col
      x = Math.floor((x - 1) / 26)
    }
    return col
  }, [])

  // Normalize a range (ensure start <= end)
  const normalizeRange = useCallback((
    cell1: { col: string; row: number },
    cell2: { col: string; row: number }
  ): SelectionRange => {
    const col1Index = colToIndex(cell1.col)
    const col2Index = colToIndex(cell2.col)
    const minCol = Math.min(col1Index, col2Index)
    const maxCol = Math.max(col1Index, col2Index)
    const minRow = Math.min(cell1.row, cell2.row)
    const maxRow = Math.max(cell1.row, cell2.row)

    return {
      startCol: indexToCol(minCol),
      endCol: indexToCol(maxCol),
      startRow: minRow,
      endRow: maxRow,
    }
  }, [colToIndex, indexToCol])

  // Check if a cell is in the selection range
  const isCellSelected = useCallback((cellKey: string): boolean => {
    if (!selection.range) return false
    const { col, row } = parseCell(cellKey)
    const startColIdx = colToIndex(selection.range.startCol)
    const endColIdx = colToIndex(selection.range.endCol)
    const colIdx = colToIndex(col)

    return (
      colIdx >= startColIdx &&
      colIdx <= endColIdx &&
      row >= selection.range.startRow &&
      row <= selection.range.endRow
    )
  }, [selection.range, parseCell, colToIndex])

  // Get all selected cells in the range
  const getSelectedCells = useCallback((): string[] => {
    if (!selection.range) return []

    const cells: string[] = []
    const startColIdx = colToIndex(selection.range.startCol)
    const endColIdx = colToIndex(selection.range.endCol)

    for (let colIdx = startColIdx; colIdx <= endColIdx; colIdx++) {
      const col = indexToCol(colIdx)
      for (let row = selection.range.startRow; row <= selection.range.endRow; row++) {
        cells.push(`${col}${row}`)
      }
    }

    return cells
  }, [selection.range, colToIndex, indexToCol])

  // Start selection from a cell
  const startSelection = useCallback((cellKey: string) => {
    const cell = parseCell(cellKey)
    setSelection({
      range: {
        startCol: cell.col,
        endCol: cell.col,
        startRow: cell.row,
        endRow: cell.row,
      },
      isDragging: true,
    })
  }, [parseCell])

  // Update selection while dragging to another cell
  const updateSelection = useCallback((cellKey: string) => {
    setSelection((prev) => {
      if (!prev.isDragging || !prev.range) return prev

      const startCell = {
        col: prev.range.startCol,
        row: prev.range.startRow,
      }
      const currentCell = parseCell(cellKey)
      const normalized = normalizeRange(startCell, currentCell)

      return {
        ...prev,
        range: normalized,
      }
    })
  }, [parseCell, normalizeRange])

  // End the selection drag
  const endSelection = useCallback(() => {
    setSelection((prev) => ({
      ...prev,
      isDragging: false,
    }))
  }, [])

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelection({
      range: null,
      isDragging: false,
    })
  }, [])

  // Select entire row
  const selectRow = useCallback((row: number, maxCols: number) => {
    setSelection({
      range: {
        startCol: 'A',
        endCol: indexToCol(maxCols - 1),
        startRow: row,
        endRow: row,
      },
      isDragging: false,
    })
  }, [indexToCol])

  // Select entire column
  const selectColumn = useCallback((col: string, maxRows: number) => {
    setSelection({
      range: {
        startCol: col,
        endCol: col,
        startRow: 1,
        endRow: maxRows,
      },
      isDragging: false,
    })
  }, [])

  // Select all cells
  const selectAll = useCallback((maxCols: number, maxRows: number) => {
    setSelection({
      range: {
        startCol: 'A',
        endCol: indexToCol(maxCols - 1),
        startRow: 1,
        endRow: maxRows,
      },
      isDragging: false,
    })
  }, [indexToCol])

  return {
    selection,
    parseCell,
    colToIndex,
    indexToCol,
    isCellSelected,
    getSelectedCells,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
    selectRow,
    selectColumn,
    selectAll,
  }
}
