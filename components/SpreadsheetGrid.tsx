"use client"
import React, { useMemo, useState, useCallback, useEffect } from 'react'
import Cell from './Cell'
import { evaluateCell } from '../lib/formulaParser'
import { useSelectionRange } from '../hooks/useSelectionRange'
import type { CellsMap, FormattingMap, FiltersMap } from '../types/spreadsheet'

const INITIAL_COLS = 10
const INITIAL_ROWS = 30

function makeCols(n: number) {
  const cols: string[] = []
  for (let i = 0; i < n; i++) {
    let s = ''
    let x = i + 1
    while (x > 0) {
      const rem = (x - 1) % 26
      s = String.fromCharCode(65 + rem) + s
      x = Math.floor((x - 1) / 26)
    }
    cols.push(s)
  }
  return cols
}

function moveItem<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...arr]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return next
}

type DragState = {
  type: 'row' | 'col'
  fromIndex: number
}

type Props = {
  cells: CellsMap
  formatting?: FormattingMap
  frozenRows?: number
  frozenCols?: number
  filters?: FiltersMap
  setCell: (k: string, v: string) => Promise<void>
  onActiveChange?: (key: string | null) => void
  maxCols?: number
  maxRows?: number
  onMaxColsChange?: (cols: number) => void
  onMaxRowsChange?: (rows: number) => void
}

export default function SpreadsheetGrid({
  cells,
  formatting = {},
  filters = {},
  setCell,
  onActiveChange,
  maxCols = INITIAL_COLS,
  maxRows = INITIAL_ROWS,
}: Props) {
  const baseColumns = useMemo(() => makeCols(maxCols), [maxCols])
  const [columnOrder, setColumnOrder] = useState<string[]>(baseColumns)
  const [rowOrder, setRowOrder] = useState<number[]>(Array.from({ length: maxRows }, (_, i) => i + 1))
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const {
    startSelection,
    updateSelection,
    endSelection,
    isCellSelected,
  } = useSelectionRange()

  useEffect(() => {
    setColumnOrder((prev) => {
      const keep = prev.filter((col) => baseColumns.includes(col))
      const missing = baseColumns.filter((col) => !keep.includes(col))
      return [...keep, ...missing]
    })
  }, [baseColumns])

  useEffect(() => {
    const allRows = Array.from({ length: maxRows }, (_, i) => i + 1)
    setRowOrder((prev) => {
      const keep = prev.filter((row) => row <= maxRows)
      const missing = allRows.filter((row) => !keep.includes(row))
      return [...keep, ...missing]
    })
  }, [maxRows])

  useEffect(() => {
    const handleMouseUp = () => {
      endSelection()
    }
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [endSelection])

  const handleSetActive = (key: string | null) => {
    setActive(key)
    onActiveChange?.(key)
  }

  function getDisplay(col: string, row: number) {
    return evaluateCell(cells, `${col}${row}`)
  }

  const isRowVisible = useCallback((row: number) => {
    if (Object.keys(filters).length === 0) return true

    for (const [col, filter] of Object.entries(filters)) {
      if (!filter.enabled || filter.values.length === 0) continue

      const cellValue = String(cells[`${col}${row}`] || '')
      if (!filter.values.includes(cellValue)) {
        return false
      }
    }
    return true
  }, [filters, cells])

  async function saveCell(key: string, value: string) {
    await setCell(key, value)
  }

  function navigate(current: string, dir: 'left' | 'right' | 'up' | 'down') {
    const m = current.match(/^([A-Z]+)(\d+)$/)
    if (!m) return

    const col = m[1]
    const row = Number(m[2])
    const colIndex = columnOrder.indexOf(col)
    const rowIndex = rowOrder.indexOf(row)

    if (colIndex === -1 || rowIndex === -1) return

    let nextColIndex = colIndex
    let nextRowIndex = rowIndex

    if (dir === 'left') nextColIndex = Math.max(0, colIndex - 1)
    if (dir === 'right') nextColIndex = Math.min(columnOrder.length - 1, colIndex + 1)
    if (dir === 'up') nextRowIndex = Math.max(0, rowIndex - 1)
    if (dir === 'down') nextRowIndex = Math.min(rowOrder.length - 1, rowIndex + 1)

    handleSetActive(`${columnOrder[nextColIndex]}${rowOrder[nextRowIndex]}`)
  }

  const handleDragStart = (type: 'row' | 'col', fromIndex: number) => {
    setDragState({ type, fromIndex })
    setDragOverIndex(fromIndex)
  }

  const handleDrop = (type: 'row' | 'col', toIndex: number) => {
    if (!dragState || dragState.type !== type || dragState.fromIndex === toIndex) {
      setDragState(null)
      setDragOverIndex(null)
      return
    }

    if (type === 'col') {
      setColumnOrder((prev) => moveItem(prev, dragState.fromIndex, toIndex))
    } else {
      setRowOrder((prev) => moveItem(prev, dragState.fromIndex, toIndex))
    }

    setDragState(null)
    setDragOverIndex(null)
  }

  const visibleRows = rowOrder.filter((row) => isRowVisible(row))

  return (
    <div className="overflow-auto select-none" style={{ maxHeight: 'calc(100vh - 220px)' }}>
      <div className="inline-block min-w-full rounded-lg border border-slate-200 bg-white">
        <div className="flex sticky top-0 z-20 bg-slate-50">
          <div className="h-9 w-14 flex-shrink-0 border-b border-r border-slate-200 bg-slate-100" />
          {columnOrder.map((col, colIndex) => {
            const isDragging = dragState?.type === 'col' && dragState.fromIndex === colIndex
            const isDragOver = dragState?.type === 'col' && dragOverIndex === colIndex

            return (
              <div
                key={col}
                draggable
                onDragStart={() => handleDragStart('col', colIndex)}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragState?.type === 'col') setDragOverIndex(colIndex)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  handleDrop('col', colIndex)
                }}
                onDragEnd={() => {
                  setDragState(null)
                  setDragOverIndex(null)
                }}
                className={[
                  'h-9 w-24 flex-shrink-0 border-b border-r border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-600',
                  'flex cursor-grab items-center justify-center transition-all duration-150',
                  isDragging ? 'scale-[0.98] bg-blue-100 opacity-70 shadow-inner' : '',
                  isDragOver ? 'bg-blue-50 ring-1 ring-inset ring-blue-400' : '',
                ].join(' ')}
                title="Drag to reorder column"
              >
                {col}
              </div>
            )
          })}
        </div>

        {visibleRows.map((row, rowIndex) => {
          const rowIsDragging = dragState?.type === 'row' && dragState.fromIndex === rowIndex
          const rowIsDragOver = dragState?.type === 'row' && dragOverIndex === rowIndex

          return (
            <div key={`row-${row}`} className="flex">
              <div
                draggable
                onDragStart={() => handleDragStart('row', rowIndex)}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragState?.type === 'row') setDragOverIndex(rowIndex)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  handleDrop('row', rowIndex)
                }}
                onDragEnd={() => {
                  setDragState(null)
                  setDragOverIndex(null)
                }}
                className={[
                  'h-9 w-14 flex-shrink-0 border-b border-r border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-600',
                  'flex cursor-grab items-center justify-center transition-all duration-150',
                  rowIsDragging ? 'bg-blue-100 opacity-70' : '',
                  rowIsDragOver ? 'bg-blue-50 ring-1 ring-inset ring-blue-400' : '',
                ].join(' ')}
                title="Drag to reorder row"
              >
                {row}
              </div>

              {columnOrder.map((col) => {
                const key = `${col}${row}`
                const raw = cells[key]
                const display = getDisplay(col, row)
                const format = formatting[key]
                const isInRange = isCellSelected(key)

                return (
                  <div
                    key={key}
                    className="h-9 w-24 flex-shrink-0 border-b border-r border-slate-200"
                    style={{ backgroundColor: format?.bgColor || '#ffffff' }}
                  >
                    <Cell
                      cellKey={key}
                      rawValue={raw}
                      displayValue={display}
                      format={format}
                      isActive={active === key}
                      isInSelectionRange={isInRange}
                      onActivate={() => handleSetActive(key)}
                      onMouseDown={() => startSelection(key)}
                      onMouseEnter={() => updateSelection(key)}
                      onChange={(value) => saveCell(key, value)}
                      onNavigate={(dir) => navigate(key, dir)}
                    />
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
