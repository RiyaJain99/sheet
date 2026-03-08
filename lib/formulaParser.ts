import type { CellsMap } from '../types/spreadsheet'

/**
 * Enhanced formula engine with support for:
 * - SUM, AVG, MIN, MAX range functions
 * - Arithmetic operations: + - * /
 * - Cell references and ranges
 * - Circular reference detection
 */

const cellRefRegex = /\b([A-Z]+)(\d+)\b/g
const rangeRegex = /([A-Z]+\d+):([A-Z]+\d+)/

function colToIndex(col: string): number {
  let n = 0
  for (let i = 0; i < col.length; i++) {
    n = n * 26 + (col.charCodeAt(i) - 64)
  }
  return n - 1
}

function indexToCol(idx: number): string {
  let s = ''
  let n = idx + 1
  while (n > 0) {
    const rem = (n - 1) % 26
    s = String.fromCharCode(65 + rem) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

function expandRange(start: string, end: string): string[] {
  const m1 = start.match(/([A-Z]+)(\d+)/)
  const m2 = end.match(/([A-Z]+)(\d+)/)
  if (!m1 || !m2) return []
  const col1 = colToIndex(m1[1])
  const row1 = Number(m1[2])
  const col2 = colToIndex(m2[1])
  const row2 = Number(m2[2])
  const cells: string[] = []
  for (let c = Math.min(col1, col2); c <= Math.max(col1, col2); c++) {
    for (let r = Math.min(row1, row2); r <= Math.max(row1, row2); r++) {
      cells.push(`${indexToCol(c)}${r}`)
    }
  }
  return cells
}

export function evaluateCell(cells: CellsMap, key: string): string | number {
  const visited = new Set<string>()
  function evalRec(k: string): number | string {
    if (visited.has(k)) return 0 // break cycles as 0
    visited.add(k)
    const raw = cells[k]
    if (!raw) return 0
    if (!raw.startsWith('=')) {
      const n = Number(raw)
      return Number.isFinite(n) ? n : raw
    }
    const expr = raw.slice(1).trim()
    
    // SUM function
    const sumMatch = expr.match(/^SUM\(([^)]+)\)$/i)
    if (sumMatch) {
      const parts = sumMatch[1].split(',').map((s: string) => s.trim())
      let total = 0
      for (const part of parts) {
        const rng = part.match(rangeRegex)
        if (rng) {
          const items = expandRange(rng[1], rng[2])
          for (const it of items) {
            const v = evalRec(it)
            total += typeof v === 'number' ? v : 0
          }
        } else {
          const refMatch = part.match(/^([A-Z]+\d+)$/)
          if (refMatch) {
            const v = evalRec(refMatch[1])
            total += typeof v === 'number' ? v : 0
          } else {
            const n = Number(part)
            total += Number.isFinite(n) ? n : 0
          }
        }
      }
      return total
    }
    
    // AVG function
    const avgMatch = expr.match(/^AVG\(([^)]+)\)$/i)
    if (avgMatch) {
      const parts = avgMatch[1].split(',').map((s: string) => s.trim())
      let total = 0
      let count = 0
      for (const part of parts) {
        const rng = part.match(rangeRegex)
        if (rng) {
          const items = expandRange(rng[1], rng[2])
          for (const it of items) {
            const v = evalRec(it)
            if (typeof v === 'number') {
              total += v
              count++
            }
          }
        } else {
          const refMatch = part.match(/^([A-Z]+\d+)$/)
          if (refMatch) {
            const v = evalRec(refMatch[1])
            if (typeof v === 'number') {
              total += v
              count++
            }
          } else {
            const n = Number(part)
            if (Number.isFinite(n)) {
              total += n
              count++
            }
          }
        }
      }
      return count > 0 ? total / count : 0
    }
    
    // MIN function
    const minMatch = expr.match(/^MIN\(([^)]+)\)$/i)
    if (minMatch) {
      const parts = minMatch[1].split(',').map((s: string) => s.trim())
      let min = Infinity
      for (const part of parts) {
        const rng = part.match(rangeRegex)
        if (rng) {
          const items = expandRange(rng[1], rng[2])
          for (const it of items) {
            const v = evalRec(it)
            if (typeof v === 'number') {
              min = Math.min(min, v)
            }
          }
        } else {
          const refMatch = part.match(/^([A-Z]+\d+)$/)
          if (refMatch) {
            const v = evalRec(refMatch[1])
            if (typeof v === 'number') {
              min = Math.min(min, v)
            }
          } else {
            const n = Number(part)
            if (Number.isFinite(n)) {
              min = Math.min(min, n)
            }
          }
        }
      }
      return min === Infinity ? 0 : min
    }
    
    // MAX function
    const maxMatch = expr.match(/^MAX\(([^)]+)\)$/i)
    if (maxMatch) {
      const parts = maxMatch[1].split(',').map((s: string) => s.trim())
      let max = -Infinity
      for (const part of parts) {
        const rng = part.match(rangeRegex)
        if (rng) {
          const items = expandRange(rng[1], rng[2])
          for (const it of items) {
            const v = evalRec(it)
            if (typeof v === 'number') {
              max = Math.max(max, v)
            }
          }
        } else {
          const refMatch = part.match(/^([A-Z]+\d+)$/)
          if (refMatch) {
            const v = evalRec(refMatch[1])
            if (typeof v === 'number') {
              max = Math.max(max, v)
            }
          } else {
            const n = Number(part)
            if (Number.isFinite(n)) {
              max = Math.max(max, n)
            }
          }
        }
      }
      return max === -Infinity ? 0 : max
    }

    // Replace cell refs with their numeric values (or 0)
    const prepared = expr.replace(cellRefRegex, (_m: string, col: string, row: string) => {
      const ref = `${col}${row}`
      const v = evalRec(ref)
      return typeof v === 'number' ? String(v) : '0'
    })

    // Evaluate simple math expression safely using Function
    try {
      // allow only digits, operators, parentheses, dots and spaces
      if (!/^[0-9+\-*/(). \t]+$/.test(prepared)) return 0
      // eslint-disable-next-line no-new-func
      // Using Function to evaluate simple arithmetic expression
      // Inputs are sanitized above.
      // We return number result when possible.
      // eslint-disable-next-line @typescript-eslint/no-implied-eval
      const fn = new Function(`return (${prepared})`)
      const res = fn()
      return typeof res === 'number' && Number.isFinite(res) ? res : 0
    } catch (e) {
      return 0
    }
  }

  return evalRec(key)
}
