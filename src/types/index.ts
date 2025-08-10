export interface Cell {
  id: string
  value: string
  formula?: string
  isEditing: boolean
  dataType?: 'text' | 'number' | 'currency' | 'percentage' | 'boolean'
  source?: string
  references?: string[]
}

export interface Column {
  id: string
  name: string
  dataType: 'text' | 'number' | 'currency' | 'percentage' | 'boolean'
  width?: number
  isVisible: boolean
}

export interface Table {
  id: string
  name: string
  columns: Column[]
  rows: Record<string, Cell[]>
  selectedRows: string[]
  createdAt: Date
  updatedAt: Date
}

export interface SpreadsheetData {
  tables: Record<string, Table>
  currentTableId: string | null
  selectedCell: string | null
  dimensions: {
    rows: number
    cols: number
  }
}

export interface CellPosition {
  row: number
  col: number
}

export interface CellRange {
  start: CellPosition
  end: CellPosition
} 