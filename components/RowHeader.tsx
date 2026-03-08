"use client"
import React from 'react'

type Props = { 
  rows: number
  onRowResize?: (row: number, height: number) => void
}

export default function RowHeader({ rows, onRowResize }: Props) {
  return (
    <div className="sticky left-0 z-10 flex flex-col bg-gray-50 border-r border-border" style={{ width: '3.5rem' }}>
      {Array.from({ length: rows }).map((_: unknown, i: number) => (
        <div 
          key={i} 
          className="h-9 w-14 text-xs text-center font-medium text-text-muted border-b border-border flex items-center justify-center select-none cursor-row-resize hover:bg-gray-100 transition-colors"
        >
          {i + 1}
        </div>
      ))}
    </div>
  )
}

