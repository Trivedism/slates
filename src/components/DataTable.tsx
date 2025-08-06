import React, { useState, useCallback, useRef } from 'react'
import { Table, Cell, Column } from '../types'
import { cn } from '../lib/utils'
import { 
  CheckSquare, 
  Square, 
  Plus, 
  ChevronDown,
  Type,
  DollarSign,
  Percent,
  Hash,
  CheckCircle
} from 'lucide-react'

interface DataTableProps {
  table: Table | null
  onCellChange: (rowId: string, columnId: string, value: string) => void
  onRowSelect: (rowId: string, selected: boolean) => void
  onSelectAllRows: (selected: boolean) => void
  onAddColumn: () => void
  onAddRow: () => void
  selectedCell: string | null
  onCellSelect: (cellId: string) => void
  onColumnNameChange: (columnId: string, newName: string) => void
}

const getDataTypeIcon = (dataType: string) => {
  switch (dataType) {
    case 'text':
      return <Type className="w-3 h-3" />
    case 'currency':
      return <DollarSign className="w-3 h-3" />
    case 'percentage':
      return <Percent className="w-3 h-3" />
    case 'number':
      return <Hash className="w-3 h-3" />
    case 'boolean':
      return <CheckCircle className="w-3 h-3" />
    default:
      return <Type className="w-3 h-3" />
  }
}

const formatCellValue = (cell: Cell, column: Column) => {
  if (!cell) return ''
  
  const value = cell.value || ''
  
  switch (column.dataType) {
    case 'currency':
      return value ? `$${value}` : ''
    case 'percentage':
      return value ? `${value}%` : ''
    case 'boolean':
      return value === 'true' ? 'Yes' : value === 'false' ? 'No' : value
    default:
      return value
  }
}

export default function DataTable({
  table,
  onCellChange,
  onRowSelect,
  onSelectAllRows,
  onAddColumn,
  onAddRow,
  selectedCell,
  onCellSelect,
  onColumnNameChange
}: DataTableProps) {
  const [editingCell, setEditingCell] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')
  const [editingColumn, setEditingColumn] = useState<string | null>(null)
  const [editingColumnName, setEditingColumnName] = useState('')
  const tableRef = useRef<HTMLDivElement>(null)

  if (!table) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <p>Select a table to view data</p>
      </div>
    )
  }

  const rowIds = Object.keys(table.rows)
  const allRowsSelected = rowIds.length > 0 && rowIds.every(id => table.selectedRows.includes(id))
  const someRowsSelected = rowIds.some(id => table.selectedRows.includes(id)) && !allRowsSelected

  const handleCellClick = (rowId: string, columnId: string) => {
    const cellId = `${rowId}-${columnId}`
    onCellSelect(cellId)
    setEditingCell(cellId)
    const cell = table.rows[rowId]?.find(c => c.id === columnId)
    setEditingValue(cell?.value || '')
  }

  const handleCellDoubleClick = (rowId: string, columnId: string) => {
    const cellId = `${rowId}-${columnId}`
    onCellSelect(cellId)
    setEditingCell(cellId)
    const cell = table.rows[rowId]?.find(c => c.id === columnId)
    setEditingValue(cell?.value || '')
  }

  const handleCellChange = (rowId: string, columnId: string, value: string) => {
    onCellChange(rowId, columnId, value)
    setEditingCell(null)
    setEditingValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent, rowId: string, columnId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleCellChange(rowId, columnId, editingValue)
    } else if (e.key === 'Escape') {
      setEditingCell(null)
      setEditingValue('')
    }
  }

  const handleColumnNameClick = (columnId: string) => {
    const column = table?.columns.find(col => col.id === columnId)
    if (column) {
      setEditingColumn(columnId)
      setEditingColumnName(column.name)
    }
  }

  const handleColumnNameChange = (columnId: string, newName: string) => {
    onColumnNameChange(columnId, newName)
    setEditingColumn(null)
    setEditingColumnName('')
  }

  const handleColumnNameKeyDown = (e: React.KeyboardEvent, columnId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleColumnNameChange(columnId, editingColumnName)
    } else if (e.key === 'Escape') {
      setEditingColumn(null)
      setEditingColumnName('')
    }
  }

  const renderCell = (rowId: string, column: Column, rowIndex: number) => {
    const cell = table.rows[rowId]?.find(c => c.id === column.id)
    const cellId = `${rowId}-${column.id}`
    const isSelected = selectedCell === cellId
    const isEditing = editingCell === cellId
    const displayValue = formatCellValue(cell || { id: column.id, value: '', isEditing: false }, column)

    return (
      <div
        key={column.id}
        className={cn(
          'border-r border-border px-3 py-2 text-sm relative min-w-0',
          isSelected && 'bg-primary/10 border-primary',
          isEditing && 'bg-background'
        )}
        style={{ width: column.width || 200 }}
      >
        {isEditing ? (
          <input
            type="text"
            value={editingValue}
            onChange={(e) => setEditingValue(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, rowId, column.id)}
            onBlur={() => handleCellChange(rowId, column.id, editingValue)}
            className="w-full bg-transparent border-none outline-none text-sm"
            autoFocus
          />
        ) : (
          <div
            className="cursor-pointer hover:bg-accent/50 rounded px-1 py-0.5 -mx-1 -my-0.5"
            onClick={() => handleCellClick(rowId, column.id)}
            onDoubleClick={() => handleCellDoubleClick(rowId, column.id)}
          >
            <div className="flex items-center space-x-1">
              <span className="truncate">{displayValue}</span>
              {cell?.source && (
                <span className="text-xs bg-green-100 text-green-800 rounded px-1 py-0.5">
                  {cell.source}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Table Header */}
      <div className="border-b border-border bg-muted/50">
        <div className="flex items-center">
          {/* Row selector column */}
          <div className="w-12 border-r border-border bg-muted flex items-center justify-center">
            <button
              onClick={() => onSelectAllRows(!allRowsSelected)}
              className="p-1 hover:bg-accent rounded"
            >
              {allRowsSelected ? (
                <CheckSquare className="w-4 h-4" />
              ) : someRowsSelected ? (
                <div className="w-4 h-4 border-2 border-current rounded-sm bg-primary/20" />
              ) : (
                <Square className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Column headers */}
          {table.columns.map((column) => (
            <div
              key={column.id}
              className="border-r border-border px-3 py-2 text-sm font-medium bg-muted flex items-center space-x-2 group"
              style={{ width: column.width || 200 }}
            >
              <div className="flex items-center space-x-1">
                {getDataTypeIcon(column.dataType)}
                {editingColumn === column.id ? (
                  <input
                    type="text"
                    value={editingColumnName}
                    onChange={(e) => setEditingColumnName(e.target.value)}
                    onKeyDown={(e) => handleColumnNameKeyDown(e, column.id)}
                    onBlur={() => handleColumnNameChange(column.id, editingColumnName)}
                    className="flex-1 bg-transparent border-none outline-none text-sm font-medium"
                    autoFocus
                  />
                ) : (
                  <span 
                    className="truncate cursor-pointer hover:bg-accent/50 rounded px-1 py-0.5 -mx-1 -my-0.5 transition-colors group-hover:bg-accent/30"
                    onClick={() => handleColumnNameClick(column.id)}
                    title="Click to edit column name"
                  >
                    {column.name}
                  </span>
                )}
              </div>
            </div>
          ))}

          {/* Add column buttons */}
          <div className="flex">
            <button
              onClick={onAddColumn}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent flex items-center space-x-1"
            >
              <Plus className="w-3 h-3" />
              <span>Add Column</span>
            </button>
            <button
              onClick={onAddColumn}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent flex items-center space-x-1"
            >
              <Plus className="w-3 h-3" />
              <span>Add Column</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Body */}
      <div className="flex-1 overflow-auto" ref={tableRef}>
        {rowIds.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            <p>No data yet. Add some rows to get started.</p>
          </div>
        ) : (
          <div>
            {rowIds.map((rowId, rowIndex) => (
              <div key={rowId} className="flex items-center border-b border-border hover:bg-accent/30">
                {/* Row number and selector */}
                <div className="w-12 border-r border-border bg-muted flex items-center justify-center">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onRowSelect(rowId, !table.selectedRows.includes(rowId))}
                      className="p-1 hover:bg-accent rounded"
                    >
                      {table.selectedRows.includes(rowId) ? (
                        <CheckSquare className="w-3 h-3" />
                      ) : (
                        <Square className="w-3 h-3" />
                      )}
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {rowIndex + 22}
                    </span>
                  </div>
                </div>

                {/* Row cells */}
                {table.columns.map((column) => renderCell(rowId, column, rowIndex))}

                {/* Empty cells for add column buttons */}
                <div className="flex">
                  <div className="w-48 border-r border-border" />
                  <div className="w-48 border-r border-border" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
} 