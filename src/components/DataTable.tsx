import React, { useState, useCallback, useRef, useEffect } from 'react'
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
  onAddColumn: () => string // Return the new column ID
  onAddRow: () => void
  selectedCell: string | null
  onCellSelect: (cellId: string) => void
  onColumnNameChange: (columnId: string, newName: string) => void
  onColumnDataTypeChange: (columnId: string, newDataType: 'text' | 'number' | 'currency' | 'percentage' | 'boolean') => void
  isRunning?: boolean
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

const getDataTypeLabel = (dataType: string) => {
  switch (dataType) {
    case 'text':
      return 'Text'
    case 'currency':
      return 'Currency'
    case 'percentage':
      return 'Percentage'
    case 'number':
      return 'Number'
    case 'boolean':
      return 'Boolean'
    default:
      return 'Text'
  }
}

const DataTypeDropdown = ({ 
  column, 
  isOpen, 
  onToggle, 
  onSelect 
}: { 
  column: Column
  isOpen: boolean
  onToggle: () => void
  onSelect: (dataType: 'text' | 'number' | 'currency' | 'percentage' | 'boolean') => void
}) => {
  const dataTypes: Array<'text' | 'number' | 'currency' | 'percentage' | 'boolean'> = [
    'text', 'number', 'currency', 'percentage', 'boolean'
  ]

  return (
    <div className="relative data-type-dropdown">
      <button
        onClick={onToggle}
        className="flex items-center space-x-1 p-1 rounded hover:bg-accent/50 transition-colors"
        title={`Change data type (currently ${getDataTypeLabel(column.dataType)})`}
      >
        {getDataTypeIcon(column.dataType)}
        <ChevronDown className="w-2 h-2" />
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[120px]">
          <div className="py-1">
            {dataTypes.map((dataType) => (
              <button
                key={dataType}
                onClick={() => {
                  onSelect(dataType)
                  onToggle()
                }}
                className={cn(
                  "w-full px-3 py-2 text-left text-sm flex items-center space-x-2",
                  dataType === column.dataType
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                {getDataTypeIcon(dataType)}
                <span>{getDataTypeLabel(dataType)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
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
  onColumnNameChange,
  onColumnDataTypeChange,
  isRunning = false
}: DataTableProps) {
  const [editingCell, setEditingCell] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')
  const [editingColumn, setEditingColumn] = useState<string | null>(null)
  const [editingColumnName, setEditingColumnName] = useState('')
  const [showDataTypeDropdown, setShowDataTypeDropdown] = useState<string | null>(null)
  const tableRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element
      if (showDataTypeDropdown && !target.closest('.data-type-dropdown')) {
        setShowDataTypeDropdown(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showDataTypeDropdown])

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
    // Don't start editing on single click, just select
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
    // If name is empty, use a numbered column name
    let finalName = newName.trim()
    if (!finalName && table) {
      const columnNumber = table.columns.length
      finalName = `Column ${columnNumber}`
    }
    onColumnNameChange(columnId, finalName || 'Column 1')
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

  // Calculate optimal cell width based on content
  const calculateCellWidth = (column: Column, rowIds: string[]): number => {
    if (!table) return column.width || 200

    // Base width for column header
    let maxWidth = Math.max(column.name.length * 10 + 60, 150)

    // Check content width for all rows in this column
    rowIds.forEach(rowId => {
      const cell = table.rows[rowId]?.find(c => c.id === column.id)
      if (cell?.value) {
        // For longer text, calculate based on wrapped text (assume ~50 chars per line)
        const textLength = cell.value.length
        let contentWidth
        
        if (textLength > 50) {
          // For long text, use a wider base width but don't make it too extreme
          contentWidth = Math.min(textLength * 8, 500) + 40
        } else {
          // For short text, calculate normally
          contentWidth = textLength * 9 + 40
        }
        
        maxWidth = Math.max(maxWidth, contentWidth)
      }
    })

    // Increase maximum width limit for better text display
    return Math.min(maxWidth, 600)
  }

  // Get dynamic column width
  const getColumnWidth = (column: Column): number => {
    if (!table) return column.width || 200
    
    const rowIds = Object.keys(table.rows)
    
    // If running AI generation, use auto-calculated width
    if (isRunning) {
      return calculateCellWidth(column, rowIds)
    }
    
    // Otherwise use stored width or calculate if not set
    return column.width || calculateCellWidth(column, rowIds)
  }

  const renderTextWithReferences = (text: string, references?: string[]) => {
    if (!references || references.length === 0) {
      return <span>{text}</span>
    }

    // Split text by reference pattern for standalone numbers
    const parts = text.split(/(\b\d+\b)/g)
    
    return (
      <span>
        {parts.map((part, index) => {
          const refMatch = part.match(/^(\d+)$/)
          if (refMatch) {
            const refNumber = parseInt(refMatch[1]) - 1 // Convert to 0-based index
            const url = references[refNumber]
            
            if (url) {
              return (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation()
                    window.open(url, '_blank', 'noopener,noreferrer')
                  }}
                  className="bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer transition-colors inline-flex items-center mx-0.5 px-1 py-0.5 rounded text-xs"
                  title={`Open: ${url}`}
                >
                  {part}
                </button>
              )
            }
          }
          return <span key={index}>{part}</span>
        })}
      </span>
    )
  }

  const renderCell = (rowId: string, column: Column, rowIndex: number) => {
    const cell = table.rows[rowId]?.find(c => c.id === column.id)
    const cellId = `${rowId}-${column.id}`
    const isSelected = selectedCell === cellId
    const isEditing = editingCell === cellId
    const displayValue = formatCellValue(cell || { id: column.id, value: '', isEditing: false }, column)
    const cellWidth = getColumnWidth(column)

    return (
      <div
        key={column.id}
        className={cn(
          'border-r border-border text-sm relative min-w-0 transition-all duration-300',
          isSelected && 'bg-primary/10 border-primary',
          isEditing && 'bg-background',
          displayValue.length > 30 ? 'min-h-[60px]' : 'min-h-[40px]',
          !isEditing && 'cursor-pointer hover:bg-accent/30'
        )}
        style={{ width: cellWidth, minWidth: cellWidth }}
        onClick={() => !isEditing && handleCellDoubleClick(rowId, column.id)}
        onDoubleClick={() => handleCellDoubleClick(rowId, column.id)}
      >
        <div className="px-3 py-2 h-full w-full">
          {isEditing ? (
            <input
              type="text"
              value={editingValue}
              onChange={(e) => setEditingValue(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, rowId, column.id)}
              onBlur={() => handleCellChange(rowId, column.id, editingValue)}
              className="w-full h-full bg-transparent border-none outline-none text-sm"
              autoFocus
            />
          ) : (
                                      <div className="flex items-start space-x-1">
              <span className={cn(
                "flex-1 leading-relaxed",
                displayValue.length > 30 ? "whitespace-normal break-words" : "whitespace-nowrap"
              )}>
                {renderTextWithReferences(displayValue, cell?.references)}
              </span>
              {cell?.source && (
                <span className={cn(
                  "text-xs rounded px-1 py-0.5 flex-shrink-0",
                  cell.source === 'AI' 
                    ? "bg-blue-100 text-blue-800" 
                    : cell.source === 'Error'
                    ? "bg-red-100 text-red-800"
                    : "bg-green-100 text-green-800"
                )}>
                  {cell.source}
                </span>
              )}
            </div>
          )}
        </div>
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
          {table.columns.map((column) => {
            const columnWidth = getColumnWidth(column)
            return (
              <div
                key={column.id}
                className="border-r border-border px-3 py-2 text-sm font-medium bg-muted flex items-center space-x-2 group transition-all duration-300"
                style={{ width: columnWidth, minWidth: columnWidth }}
              >
              <div className="flex items-center space-x-1">
                <DataTypeDropdown
                  column={column}
                  isOpen={showDataTypeDropdown === column.id}
                  onToggle={() => setShowDataTypeDropdown(showDataTypeDropdown === column.id ? null : column.id)}
                  onSelect={(newDataType) => onColumnDataTypeChange(column.id, newDataType)}
                />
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
                    {column.name || `Column ${table?.columns.findIndex(col => col.id === column.id) + 1 || 1}`}
                  </span>
                )}
                              </div>
              </div>
            )
          })}

          {/* Add column buttons */}
          <div className="flex">
            <button
              onClick={() => {
                const newColumnId = onAddColumn()
                // Start editing the new column immediately with empty text
                setTimeout(() => {
                  setEditingColumn(newColumnId)
                  setEditingColumnName('')
                }, 100)
              }}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent flex items-center space-x-1"
            >
              <Plus className="w-3 h-3" />
              <span>Add Column</span>
            </button>
            <button
              onClick={() => {
                const newColumnId = onAddColumn()
                // Start editing the new column immediately with empty text
                setTimeout(() => {
                  setEditingColumn(newColumnId)
                  setEditingColumnName('')
                }, 100)
              }}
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
                      {rowIndex + 1}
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