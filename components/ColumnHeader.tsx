"use client"
import React from 'react'

type Props = { 
  columns: string[]
  onColumnResize?: (col: string, width: number) => void
}

export default function ColumnHeader({ columns, onColumnResize }: Props) {
  return (
    <div 
      className="sticky top-0 z-20 flex bg-gray-50 border-b border-border"
      style={{ marginLeft: '3.5rem' }}
    >
      {columns.map((c: string) => (
        <div 
          key={c} 
          className="flex-shrink-0 w-24 h-8 text-xs text-center font-medium text-text-muted border-r border-border leading-8 select-none cursor-col-resize hover:bg-gray-100 transition-colors"
        >
          {c}
        </div>
      ))}
    </div>
  )
}

