"use client"
import React, { useRef, useEffect, ChangeEvent, KeyboardEvent } from 'react'
import type { CellFormat } from '../types/spreadsheet'

type Props = {
  cellKey: string
  rawValue: string | undefined
  displayValue: string | number
  format?: CellFormat
  isActive: boolean
  isSelected?: boolean
  isInSelectionRange?: boolean
  onActivate: () => void
  onMouseDown?: () => void
  onMouseEnter?: () => void
  onChange: (v: string) => void
  onNavigate: (dir: 'left' | 'right' | 'up' | 'down') => void
  onFormatChange?: (format: CellFormat) => void
}

export default function Cell({ 
  cellKey, 
  rawValue, 
  displayValue, 
  format,
  isActive, 
  isSelected,
  isInSelectionRange,
  onActivate, 
  onMouseDown,
  onMouseEnter,
  onChange, 
  onNavigate,
  onFormatChange
}: Props) {
  const ref = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isActive) ref.current?.focus()
  }, [isActive])

  // Build style from format
  const cellStyle: React.CSSProperties = {
    fontWeight: format?.bold ? 'bold' : 'normal',
    fontStyle: format?.italic ? 'italic' : 'normal',
    color: format?.textColor || '#111827',
    backgroundColor: format?.bgColor || '#ffffff',
    textAlign: format?.textAlign || 'left',
  }

  return (
    <div 
      onClick={onActivate}
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      className={`
        w-full h-full border border-border transition-colors duration-100 select-none
        ${isActive 
          ? 'bg-white border-primary ring-1 ring-primary z-10' 
          : isInSelectionRange
          ? 'bg-blue-50 border-blue-200'
          : isSelected
          ? 'bg-blue-100'
          : 'bg-white hover:bg-gray-50'
        }
      `}
      style={cellStyle}
    >
      <input
        ref={ref}
        className="w-full h-full bg-transparent outline-none text-sm px-2 py-1 cursor-cell"
        style={cellStyle}
        value={isActive ? (rawValue ?? '') : String(displayValue ?? '')}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Tab') {
            e.preventDefault()
            onNavigate('right')
          }
          if (e.key === 'Enter') {
            e.preventDefault()
            onNavigate('down')
          }
          if (e.key === 'ArrowLeft') onNavigate('left')
          if (e.key === 'ArrowRight') onNavigate('right')
          if (e.key === 'ArrowUp') onNavigate('up')
          if (e.key === 'ArrowDown') onNavigate('down')
        }}
        placeholder=""
      />
    </div>
  )
}
