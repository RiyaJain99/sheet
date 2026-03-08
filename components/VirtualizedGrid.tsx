"use client"
import React, { useMemo, useCallback } from 'react'
import { FixedSizeList as List } from 'react-window'
import { useSpreadsheetStore } from '@/store/appStore'
import type { CellsMap } from '@/types/spreadsheet'

interface VirtualizedGridProps {
  cells: CellsMap
  maxRows: number
  maxCols: number
  onCellChange: (cell: string, value: string) => void
  onCellSelect: (cell: string) => void
  frozenRows: number
  frozenCols: number
}

const CELL_WIDTH = 100
const CELL_HEIGHT = 32
const HEADER_HEIGHT = 32

export default function VirtualizedGrid({
  cells,
  maxRows,
  maxCols,
  onCellChange,
  onCellSelect,
  frozenRows,
  frozenCols,
}: VirtualizedGridProps) {
  const { selectedCell } = useSpreadsheetStore()

  const columns = useMemo(() => {
    const cols = []
    for (let i = 0; i < maxCols; i++) {
      let col = ''
      let n = i + 1
      while (n > 0) {
        const rem = (n - 1) % 26
        col = String.fromCharCode(65 + rem) + col
        n = Math.floor((n - 1) / 26)
      }
      cols.push(col)
    }
    return cols
  }, [maxCols])

  const Row = useCallback(
    ({ index, style }: { index: number; style: React.CSSProperties }) => {
      const row = index + 1
      return (
        <div style={style} className="flex">
          {/* Row Header */}
          <div
            className="bg-slate-100 dark:bg-slate-800 border-r border-b border-slate-300 dark:border-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-400"
            style={{ width: 40, minWidth: 40, height: CELL_HEIGHT }}
          >
            {row}
          </div>

          {/* Cells */}
          {columns.map((col) => {
            const cellKey = `${col}${row}`
            const isSelected = selectedCell === cellKey
            const cellValue = cells[cellKey] || ''

            return (
              <input
                key={cellKey}
                type="text"
                value={cellValue}
                onChange={(e) => onCellChange(cellKey, e.target.value)}
                onFocus={() => onCellSelect(cellKey)}
                className={`flex-1 px-2 py-1 border-r border-b border-slate-200 dark:border-slate-700 outline-none transition-all ${
                  isSelected
                    ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
                style={{ width: CELL_WIDTH, minWidth: CELL_WIDTH, height: CELL_HEIGHT }}
                placeholder="—"
              />
            )
          })}
        </div>
      )
    },
    [columns, cells, selectedCell, onCellChange, onCellSelect]
  )

  return (
    <div className="flex flex-col border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
      {/* Column Headers */}
      <div className="flex bg-slate-100 dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700">
        <div
          className="bg-slate-200 dark:bg-slate-900 border-r border-slate-300 dark:border-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-400"
          style={{ width: 40, minWidth: 40, height: HEADER_HEIGHT }}
        />
        {columns.map((col) => (
          <div
            key={col}
            className="flex items-center justify-center font-bold text-slate-600 dark:text-slate-400 border-r border-slate-300 dark:border-slate-700"
            style={{ width: CELL_WIDTH, minWidth: CELL_WIDTH, height: HEADER_HEIGHT }}
          >
            {col}
          </div>
        ))}
      </div>

      {/* Virtualized Rows */}
      <List
        height={500}
        itemCount={maxRows}
        itemSize={CELL_HEIGHT}
        width={40 + columns.length * CELL_WIDTH}
      >
        {Row}
      </List>
    </div>
  )
}
