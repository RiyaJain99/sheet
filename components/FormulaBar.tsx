"use client"
import React, { ChangeEvent } from 'react'

type Props = {
  value: string
  onChange: (v: string) => void
}

export default function FormulaBar({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2 w-full">
      <span className="text-sm font-bold text-slate-500 px-2 select-none w-8 text-center">fx</span>
      <div className="flex-1 relative">
        <input
          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all shadow-sm"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          placeholder="Enter value or formula (e.g., =SUM(A1:A5))"
        />
      </div>
    </div>
  )
}

