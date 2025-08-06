import React from 'react'
import { Table } from '../types'
import { Plus, MoreVertical } from 'lucide-react'
import { cn } from '../lib/utils'

interface TableSidebarProps {
  tables: Record<string, Table>
  currentTableId: string | null
  onTableSelect: (tableId: string) => void
  onAddTable: () => void
  onDeleteTable: (tableId: string) => void
  onRenameTable: (tableId: string, newName: string) => void
}

export default function TableSidebar({
  tables,
  currentTableId,
  onTableSelect,
  onAddTable,
  onDeleteTable,
  onRenameTable
}: TableSidebarProps) {
  const [editingTableId, setEditingTableId] = React.useState<string | null>(null)
  const [editingName, setEditingName] = React.useState('')

  const handleRenameStart = (table: Table) => {
    setEditingTableId(table.id)
    setEditingName(table.name)
  }

  const handleRenameSave = () => {
    if (editingTableId && editingName.trim()) {
      onRenameTable(editingTableId, editingName.trim())
    }
    setEditingTableId(null)
    setEditingName('')
  }

  const handleRenameCancel = () => {
    setEditingTableId(null)
    setEditingName('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameSave()
    } else if (e.key === 'Escape') {
      handleRenameCancel()
    }
  }

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Tables</h2>
          <button
            onClick={onAddTable}
            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground"
            title="Add new table"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table List */}
      <div className="flex-1 overflow-y-auto p-2">
        {Object.values(tables).length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No tables yet</p>
            <button
              onClick={onAddTable}
              className="mt-2 text-xs text-primary hover:underline"
            >
              Create your first table
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {Object.values(tables).map((table) => (
              <div
                key={table.id}
                className={cn(
                  'group flex items-center justify-between p-2 rounded cursor-pointer transition-colors',
                  currentTableId === table.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent'
                )}
                onClick={() => onTableSelect(table.id)}
              >
                <div className="flex-1 min-w-0">
                  {editingTableId === table.id ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={handleKeyDown}
                      onBlur={handleRenameSave}
                      className="w-full bg-transparent border-none outline-none text-sm"
                      autoFocus
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium truncate">
                        {table.name}
                      </span>
                      <span className="text-xs opacity-70">
                        ({Object.keys(table.rows).length} rows)
                      </span>
                    </div>
                  )}
                </div>
                
                {currentTableId === table.id && editingTableId !== table.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRenameStart(table)
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-accent/50 transition-opacity"
                  >
                    <MoreVertical className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
} 