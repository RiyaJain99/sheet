/**
 * CSV Export/Import utilities for spreadsheet data
 */

import type { CellsMap } from '@/types/spreadsheet'

export function exportToCSV(cells: CellsMap, maxCols: number, maxRows: number, filename: string = 'export.csv') {
  const rows: string[][] = []

  // Generate column headers
  const columns: string[] = []
  for (let i = 0; i < maxCols; i++) {
    let col = ''
    let n = i + 1
    while (n > 0) {
      const rem = (n - 1) % 26
      col = String.fromCharCode(65 + rem) + col
      n = Math.floor((n - 1) / 26)
    }
    columns.push(col)
  }

  // Build rows
  for (let row = 1; row <= maxRows; row++) {
    const rowData: string[] = []
    for (const col of columns) {
      const cellKey = `${col}${row}`
      const value = cells[cellKey] || ''
      // Escape CSV values
      rowData.push(`"${value.replace(/"/g, '""')}"`)
    }
    rows.push(rowData)
  }

  // Convert to CSV string
  const csv = rows.map((row) => row.join(',')).join('\n')

  // Create download
  const element = document.createElement('a')
  element.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`)
  element.setAttribute('download', filename)
  element.style.display = 'none'
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

export function importFromCSV(
  file: File,
  onImport: (cells: CellsMap) => void
) {
  const reader = new FileReader()

  reader.onload = (event) => {
    const csv = event.target?.result as string
    const lines = csv.split('\n')
    const cells: CellsMap = {}

    lines.forEach((line, rowIdx) => {
      if (!line.trim()) return

      // Parse CSV row (handle quoted values)
      const row: string[] = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i++) {
        const char = line[i]

        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            // Escaped quote
            current += '"'
            i++
          } else {
            // Toggle quote state
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          // End of cell
          row.push(current.trim())
          current = ''
        } else {
          current += char
        }
      }

      // Add last cell
      if (current) {
        row.push(current.trim())
      }

      // Map to cells
      row.forEach((value, colIdx) => {
        let col = ''
        let n = colIdx + 1
        while (n > 0) {
          const rem = (n - 1) % 26
          col = String.fromCharCode(65 + rem) + col
          n = Math.floor((n - 1) / 26)
        }

        const cellKey = `${col}${rowIdx + 1}`
        // Remove quotes if present
        cells[cellKey] = value.replace(/^"(.*)"$/, '$1')
      })
    })

    onImport(cells)
  }

  reader.readAsText(file)
}
