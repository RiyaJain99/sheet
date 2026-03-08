"use client"
import React, { useState } from 'react'
import {
  Plus,
  Minus,
  Trash2,
  Copy,
  Scissors,
  Clipboard,
  Download,
  Upload,
  MoreHorizontal,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  CornerUpRight,
  Filter,
  Palette,
  Eraser,
  Lock,
} from 'lucide-react'
import type { CellFormat } from '../types/spreadsheet'

interface ToolbarProps {
  onAddRow?: () => void
  onDeleteRow?: () => void
  onAddColumn?: () => void
  onDeleteColumn?: () => void
  onCopy?: () => void
  onCut?: () => void
  onPaste?: () => void
  onExport?: () => void
  onImport?: () => void
  onBold?: () => void
  onItalic?: () => void
  onTextColor?: (color: string) => void
  onBgColor?: (color: string) => void
  onAlign?: (align: 'left' | 'center' | 'right') => void
  onFreezeRows?: (count: number) => void
  onFreezeCols?: (count: number) => void
  onToggleFilter?: (column: string) => void
  onClearContent?: () => void
  isBold?: boolean
  isItalic?: boolean
  hasEditPermission?: boolean
}

export default function Toolbar({
  onAddRow,
  onDeleteRow,
  onAddColumn,
  onDeleteColumn,
  onCopy,
  onCut,
  onPaste,
  onExport,
  onImport,
  onBold,
  onItalic,
  onTextColor,
  onBgColor,
  onAlign,
  onFreezeRows,
  onFreezeCols,
  onToggleFilter,
  onClearContent,
  isBold = false,
  isItalic = false,
  hasEditPermission = true,
}: ToolbarProps) {
  const [showMore, setShowMore] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState<'text' | 'bg' | null>(null)
  const [showFreezeMenu, setShowFreezeMenu] = useState(false)

  const textColors = [
    '#000000', '#374151', '#6B7280', '#9CA3AF',
    '#DC2626', '#EA580C', '#D97706', '#65A30D',
    '#16A34A', '#0D9488', '#2563EB', '#7C3AED',
    '#DB2777', '#E11D48',
  ]

  const bgColors = [
    '#FFFFFF', '#F3F4F6', '#E5E7EB', '#D1D5DB',
    '#FEE2E2', '#FFEDD5', '#FEF3C7', '#ECFCCB',
    '#D1FAE5', '#CFFAFE', '#DBEAFE', '#EDE9FE',
    '#FAF5FF', '#FDF2F8',
  ]

  const TooltipButton = ({
    icon: Icon,
    onClick,
    title,
    disabled = false,
    active = false,
  }: {
    icon: React.ElementType
    onClick?: () => void
    title: string
    disabled?: boolean
    active?: boolean
  }) => (
    <button
      onClick={onClick}
      disabled={disabled || !hasEditPermission}
      className={`
        p-1.5 rounded transition-colors duration-150 relative
        ${disabled || !hasEditPermission
          ? 'text-text-subtle cursor-not-allowed' 
          : active
            ? 'bg-gray-200 text-text'
            : 'text-text-muted hover:bg-gray-100 hover:text-text'
        }
      `}
      title={title}
    >
      <Icon size={16} />
    </button>
  )

  const ColorPicker = ({ type }: { type: 'text' | 'bg' }) => (
    <div className="absolute top-full left-0 mt-1 p-2 bg-surface border border-border rounded-lg shadow-lg z-50 grid grid-cols-7 gap-1">
      {(type === 'text' ? textColors : bgColors).map((color) => (
        <button
          key={color}
          onClick={() => {
            if (type === 'text') {
              onTextColor?.(color)
            } else {
              onBgColor?.(color)
            }
            setShowColorPicker(null)
          }}
          className="w-5 h-5 rounded border border-border hover:scale-110 transition-transform"
          style={{ backgroundColor: color }}
          title={color}
        />
      ))}
    </div>
  )

  return (
    <div className="fixed top-14 left-0 right-0 z-40 bg-surface border-b border-border h-11">
      <div className="h-full px-3 flex items-center gap-0.5">
        {/* Structure Group - Rows */}
        <div className="flex items-center gap-0.5 pr-2 border-r border-border">
          <TooltipButton
            icon={Plus}
            onClick={onAddRow}
            title="Add row"
          />
          <TooltipButton
            icon={Minus}
            onClick={onDeleteRow}
            title="Delete row"
          />
        </div>

        {/* Structure Group - Columns */}
        <div className="flex items-center gap-0.5 px-2 border-r border-border">
          <TooltipButton
            icon={Plus}
            onClick={onAddColumn}
            title="Add column"
          />
          <TooltipButton
            icon={Trash2}
            onClick={onDeleteColumn}
            title="Delete column"
          />
        </div>

        {/* Formatting Group */}
        <div className="flex items-center gap-0.5 px-2 border-r border-border">
          <TooltipButton
            icon={Bold}
            onClick={onBold}
            title="Bold (Ctrl+B)"
            active={isBold}
          />
          <TooltipButton
            icon={Italic}
            onClick={onItalic}
            title="Italic (Ctrl+I)"
            active={isItalic}
          />
          
          {/* Text Color */}
          <div className="relative">
            <TooltipButton
              icon={Palette}
              onClick={() => setShowColorPicker(showColorPicker === 'text' ? null : 'text')}
              title="Text color"
            />
            {showColorPicker === 'text' && <ColorPicker type="text" />}
          </div>

          {/* Background Color */}
          <div className="relative">
            <TooltipButton
              icon={Palette}
              onClick={() => setShowColorPicker(showColorPicker === 'bg' ? null : 'bg')}
              title="Background color"
            />
            {showColorPicker === 'bg' && <ColorPicker type="bg" />}
          </div>

          {/* Alignment */}
          <TooltipButton
            icon={AlignLeft}
            onClick={() => onAlign?.('left')}
            title="Align left"
          />
          <TooltipButton
            icon={AlignCenter}
            onClick={() => onAlign?.('center')}
            title="Align center"
          />
          <TooltipButton
            icon={AlignRight}
            onClick={() => onAlign?.('right')}
            title="Align right"
          />
        </div>

          {/* Freeze */}
        <div className="relative px-2 border-r border-border">
          <TooltipButton
            icon={CornerUpRight}
            onClick={() => setShowFreezeMenu(!showFreezeMenu)}
            title="Freeze rows/columns"
          />
          {showFreezeMenu && (
            <div className="absolute top-full left-0 mt-1 w-40 bg-surface border border-border rounded-lg shadow-lg py-1 z-50">
              <div className="px-3 py-1.5 text-xs font-medium text-text-muted uppercase">Freeze rows</div>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <button
                  key={`row-${n}`}
                  onClick={() => {
                    onFreezeRows?.(n)
                    setShowFreezeMenu(false)
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm text-text hover:bg-gray-50"
                >
                  {n === 0 ? 'No frozen rows' : `${n} row${n > 1 ? 's' : ''}`}
                </button>
              ))}
              <div className="border-t border-border my-1" />
              <div className="px-3 py-1.5 text-xs font-medium text-text-muted uppercase">Freeze columns</div>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <button
                  key={`col-${n}`}
                  onClick={() => {
                    onFreezeCols?.(n)
                    setShowFreezeMenu(false)
                  }}
                  className="w-full px-3 py-1.5 text-left text-sm text-text hover:bg-gray-50"
                >
                  {n === 0 ? 'No frozen columns' : `${n} column${n > 1 ? 's' : ''}`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter */}
        <div className="flex items-center gap-0.5 px-2 border-r border-border">
          <TooltipButton
            icon={Filter}
            onClick={() => onToggleFilter?.('A')}
            title="Filter"
          />
        </div>

        {/* Editing Group */}
        <div className="flex items-center gap-0.5 px-2 border-r border-border">
          <TooltipButton
            icon={Copy}
            onClick={onCopy}
            title="Copy (Ctrl+C)"
          />
          <TooltipButton
            icon={Scissors}
            onClick={onCut}
            title="Cut (Ctrl+X)"
          />
          <TooltipButton
            icon={Clipboard}
            onClick={onPaste}
            title="Paste (Ctrl+V)"
          />
          <TooltipButton
            icon={Eraser}
            onClick={onClearContent}
            title="Clear content"
          />
        </div>

        {/* Data Group */}
        <div className="flex items-center gap-0.5 px-2">
          <TooltipButton
            icon={Download}
            onClick={onExport}
            title="Export as CSV"
          />
          <TooltipButton
            icon={Upload}
            onClick={onImport}
            title="Import from CSV"
          />

          {/* More Options */}
          <div className="relative">
            <TooltipButton
              icon={MoreHorizontal}
              onClick={() => setShowMore(!showMore)}
              title="More options"
            />
            {showMore && (
              <div className="absolute left-0 top-full mt-1 w-44 bg-surface border border-border rounded-lg shadow-lg py-1 z-50">
                <button className="w-full px-3 py-1.5 text-left text-sm text-text hover:bg-gray-50">
                  Format cells
                </button>
                <button className="w-full px-3 py-1.5 text-left text-sm text-text hover:bg-gray-50">
                  Sort range
                </button>
                <button className="w-full px-3 py-1.5 text-left text-sm text-text hover:bg-gray-50">
                  Find and replace
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

