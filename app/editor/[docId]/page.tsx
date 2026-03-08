"use client"
import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useSpreadsheet } from '../../../hooks/useSpreadsheet'
import SpreadsheetGrid from '../../../components/SpreadsheetGrid'
import FormulaBar from '../../../components/FormulaBar'
import PresenceIndicator from '../../../components/PresenceIndicator'
import RenameDialog from '../../../components/RenameDialog'
import Toolbar from '../../../components/Toolbar'
import Navbar from '../../../components/Navbar'
import { usePresence } from '../../../hooks/usePresence'
import { db, getCurrentUser } from '../../../lib/firebase'
import { doc, updateDoc } from 'firebase/firestore'
import type { CellFormat } from '../../../types/spreadsheet'

export default function EditorPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const docId = typeof params?.docId === 'string' ? params.docId : ''
  
  const { 
    title, 
    cells, 
    formatting,
    frozenRows,
    frozenCols,
    filters,
    setCellValue,
    setCellFormatting,
    setFrozenRows,
    setFrozenCols,
    setColumnFilter,
    clearCellContent,
    hasEditPermission,
    saving, 
    savedAt 
  } = useSpreadsheet(docId, searchParams.get('name'))
  
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [showRenameDialog, setShowRenameDialog] = useState(false)
  const [maxRows, setMaxRows] = useState(30)
  const [maxCols, setMaxCols] = useState(10)
  const [selectedCell, setSelectedCell] = useState<string | null>(null)
  
  // Formatting state for selected cell
  const [isBold, setIsBold] = useState(false)
  const [isItalic, setIsItalic] = useState(false)
  
  useEffect(() => {
    const unsubscribe = getCurrentUser((user) => {
      setCurrentUser(user)
    })
    return () => unsubscribe?.()
  }, [])
  
  const userMeta = currentUser ? { 
    userId: currentUser.uid, 
    displayName: currentUser.displayName ?? 'User', 
    color: '#'+(currentUser.uid?.slice(0,6) || '888') 
  } : null
  const { users } = usePresence(docId as string | undefined, userMeta)

  const activeRaw = selectedCell ? cells[selectedCell] ?? '' : ''

  // Update formatting state when selected cell changes
  useEffect(() => {
    if (selectedCell && formatting[selectedCell]) {
      const fmt = formatting[selectedCell]
      setIsBold(fmt.bold || false)
      setIsItalic(fmt.italic || false)
    } else {
      setIsBold(false)
      setIsItalic(false)
    }
  }, [selectedCell, formatting])

  const handleRename = async (newTitle: string) => {
    if (!docId) return
    try {
      await updateDoc(doc(db, 'documents', docId), { title: newTitle })
      setShowRenameDialog(false)
    } catch (err) {
      console.error('Failed to rename:', err)
    }
  }

  const handleAddRow = () => {
    setMaxRows(prev => Math.min(prev + 5, 100))
  }

  const handleDeleteRow = () => {
    setMaxRows(prev => Math.max(prev - 5, 10))
  }

  const handleAddColumn = () => {
    setMaxCols(prev => Math.min(prev + 5, 26))
  }

  const handleDeleteColumn = () => {
    setMaxCols(prev => Math.max(prev - 1, 2))
  }

  const handleBold = useCallback(() => {
    if (!selectedCell) return
    const newFormat: CellFormat = {
      ...formatting[selectedCell],
      bold: !isBold
    }
    setCellFormatting(selectedCell, newFormat)
    setIsBold(!isBold)
  }, [selectedCell, formatting, isBold, setCellFormatting])

  const handleItalic = useCallback(() => {
    if (!selectedCell) return
    const newFormat: CellFormat = {
      ...formatting[selectedCell],
      italic: !isItalic
    }
    setCellFormatting(selectedCell, newFormat)
    setIsItalic(!isItalic)
  }, [selectedCell, formatting, isItalic, setCellFormatting])

  const handleTextColor = useCallback((color: string) => {
    if (!selectedCell) return
    const newFormat: CellFormat = {
      ...formatting[selectedCell],
      textColor: color
    }
    setCellFormatting(selectedCell, newFormat)
  }, [selectedCell, formatting, setCellFormatting])

  const handleBgColor = useCallback((color: string) => {
    if (!selectedCell) return
    const newFormat: CellFormat = {
      ...formatting[selectedCell],
      bgColor: color
    }
    setCellFormatting(selectedCell, newFormat)
  }, [selectedCell, formatting, setCellFormatting])

  const handleAlign = useCallback((align: 'left' | 'center' | 'right') => {
    if (!selectedCell) return
    const newFormat: CellFormat = {
      ...formatting[selectedCell],
      textAlign: align
    }
    setCellFormatting(selectedCell, newFormat)
  }, [selectedCell, formatting, setCellFormatting])

  const handleFreezeRows = useCallback((count: number) => {
    setFrozenRows(count)
  }, [setFrozenRows])

  const handleFreezeCols = useCallback((count: number) => {
    setFrozenCols(count)
  }, [setFrozenCols])

  const handleToggleFilter = useCallback((column: string) => {
    const currentFilter = filters[column]
    if (currentFilter?.enabled) {
      setColumnFilter(column, null)
    } else {
      setColumnFilter(column, {
        column,
        values: [],
        enabled: true
      })
    }
  }, [filters, setColumnFilter])

  const handleClearContent = useCallback(() => {
    if (selectedCell) {
      clearCellContent(selectedCell)
    }
  }, [selectedCell, clearCellContent])

  const handleCopy = () => {
    if (selectedCell) {
      navigator.clipboard.writeText(cells[selectedCell] ?? '')
    }
  }

  const handleCut = () => {
    if (selectedCell) {
      const value = cells[selectedCell] ?? ''
      navigator.clipboard.writeText(value)
      clearCellContent(selectedCell)
    }
  }

  const handlePaste = async () => {
    const text = await navigator.clipboard.readText()
    if (selectedCell) {
      setCellValue(selectedCell, text)
    }
  }

  const handleExport = () => {
    // Export as CSV
    let csv = ''
    for (let row = 1; row <= maxRows; row++) {
      const rowData: string[] = []
      for (let col = 0; col < maxCols; col++) {
        const colLetter = String.fromCharCode(65 + col)
        const cellValue = cells[`${colLetter}${row}`] || ''
        // Escape quotes and wrap in quotes if contains comma
        const escaped = cellValue.includes(',') || cellValue.includes('"')
          ? `"${cellValue.replace(/"/g, '""')}"`
          : cellValue
        rowData.push(escaped)
      }
      csv += rowData.join(',') + '\n'
    }
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title || 'sheet'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.csv'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      
      const text = await file.text()
      const lines = text.split('\n')
      
      lines.forEach((line, rowIdx) => {
        const values = line.split(',')
        values.forEach((value, colIdx) => {
          const colLetter = String.fromCharCode(65 + colIdx)
          const cellKey = `${colLetter}${rowIdx + 1}`
          setCellValue(cellKey, value.replace(/^"|"$/g, '').replace(/""/g, '"'))
        })
      })
    }
    input.click()
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Navbar */}
      <Navbar 
        sheetName={title}
        sheetId={docId}
      />

      {/* Rename Dialog */}
      <RenameDialog 
        isOpen={showRenameDialog}
        title={title}
        onClose={() => setShowRenameDialog(false)}
        onSave={handleRename}
      />

      {/* Toolbar */}
      <Toolbar
        onAddRow={handleAddRow}
        onDeleteRow={handleDeleteRow}
        onAddColumn={handleAddColumn}
        onDeleteColumn={handleDeleteColumn}
        onBold={handleBold}
        onItalic={handleItalic}
        onTextColor={handleTextColor}
        onBgColor={handleBgColor}
        onAlign={handleAlign}
        onFreezeRows={handleFreezeRows}
        onFreezeCols={handleFreezeCols}
        onToggleFilter={handleToggleFilter}
        onClearContent={handleClearContent}
        onCopy={handleCopy}
        onCut={handleCut}
        onPaste={handlePaste}
        onExport={handleExport}
        onImport={handleImport}
        isBold={isBold}
        isItalic={isItalic}
        hasEditPermission={hasEditPermission}
      />

      {/* Header with title and formula bar */}
      <div className="border-b border-border bg-surface px-4 pb-3 pt-14 sm:px-6">
        <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <button 
              onClick={() => window.history.back()}
              className="text-sm text-text-muted transition-colors hover:text-text"
              title="Go back"
            >
              ← Back
            </button>
            <div
              onClick={() => setShowRenameDialog(true)}
              className="group min-w-0 cursor-pointer"
            >
              <h2 className="truncate text-lg font-semibold text-text transition group-hover:underline">{title}</h2>
              <p className="text-xs text-text-muted">Click to rename</p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-start md:self-auto">
            <PresenceIndicator users={users} />
            <div className={`rounded px-2 py-1 text-xs ${
              saving ? 'bg-yellow-50 text-yellow-700' : 'bg-green-50 text-green-700'
            }`}>
              {saving ? 'Saving...' : savedAt ? 'Saved' : ''}
            </div>
          </div>
        </div>
        
        {/* Formula Bar */}
        <FormulaBar 
          value={activeRaw} 
          onChange={v => { 
            if (selectedCell) setCellValue(selectedCell, v) 
          }} 
        />
      </div>

      {/* Spreadsheet Grid */}
      <div className="flex-1 overflow-auto bg-gradient-to-b from-slate-50 to-slate-100 p-4 pt-3 sm:px-6">
        <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-subtle">
          <SpreadsheetGrid 
            cells={cells}
            formatting={formatting}
            frozenRows={frozenRows}
            frozenCols={frozenCols}
            filters={filters}
            setCell={setCellValue}
            onActiveChange={setSelectedCell}
            maxRows={maxRows}
            maxCols={maxCols}
            onMaxRowsChange={setMaxRows}
            onMaxColsChange={setMaxCols}
          />
        </div>
      </div>

      {/* Status Footer */}
      <div className="h-8 px-4 bg-surface border-t border-border flex items-center justify-between text-xs text-text-muted">
        <div className="flex items-center gap-4">
          <span>{maxCols} columns × {maxRows} rows</span>
          {frozenRows > 0 && <span>{frozenRows} frozen row{frozenRows > 1 ? 's' : ''}</span>}
          {frozenCols > 0 && <span>{frozenCols} frozen col{frozenCols > 1 ? 's' : ''}</span>}
        </div>
        <span>{users.length} active user{users.length !== 1 ? 's' : ''}</span>
      </div>
    </div>
  )
}
