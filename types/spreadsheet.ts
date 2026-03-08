export type CellsMap = Record<string, string>

// Cell formatting options
export interface CellFormat {
  bold?: boolean
  italic?: boolean
  textColor?: string
  bgColor?: string
  textAlign?: 'left' | 'center' | 'right'
}

export type FormattingMap = Record<string, CellFormat>

// Filter configuration for columns
export interface FilterConfig {
  column: string
  values: string[]  // visible values - if empty, show all
  enabled: boolean
}

export type FiltersMap = Record<string, FilterConfig>

// Permissions
export type Permission = 'view' | 'edit'

export interface DocumentData {
  title: string
  createdBy: string
  updatedAt: { seconds?: number; nanoseconds?: number } | null
  createdAt?: { seconds?: number; nanoseconds?: number } | null
  cells?: CellsMap
  formatting?: FormattingMap
  frozenRows?: number
  frozenCols?: number
  filters?: FiltersMap
  permissions?: Record<string, Permission>
  ownerId?: string
}

export interface PresenceUser {
  userId: string
  displayName: string
  color: string
  lastSeen: number
}

