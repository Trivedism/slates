import React from 'react'
import { Table } from '../types'
import { 
  Play, 
  ChevronDown, 
  Plus, 
  Calendar,
  FileText,
  Edit3,
  HelpCircle
} from 'lucide-react'

interface TableHeaderProps {
  table: Table | null
  onRunTable: () => void
  onAddRows: () => void
  onAddColumn: () => void
  onSchedule: () => void
}

export default function TableHeader({
  table,
  onRunTable,
  onAddRows,
  onAddColumn,
  onSchedule
}: TableHeaderProps) {
  return (
    <header className="border-b border-border bg-background p-4">
      <div className="flex items-center justify-between">
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 text-sm">
          <button className="text-primary hover:underline font-medium">
            Tables
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="font-medium text-foreground">
            {table?.name || 'Untitled Table'}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {/* Run Table Button */}
          <div className="relative">
            <button
              onClick={onRunTable}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Run Table</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Menu Buttons */}
          <div className="flex items-center space-x-1">
            <button className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded flex items-center space-x-1">
              <FileText className="w-3 h-3" />
              <span>File</span>
            </button>
            <button className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded flex items-center space-x-1">
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>
            <button className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded flex items-center space-x-1">
              <HelpCircle className="w-3 h-3" />
              <span>Help</span>
            </button>
          </div>

          {/* Data Manipulation Buttons */}
          <div className="flex items-center space-x-2">
            <div className="relative">
              <button
                onClick={onAddRows}
                className="flex items-center space-x-2 px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80"
              >
                <Plus className="w-3 h-3" />
                <span>Add Rows</span>
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>
            
            <button
              onClick={onAddColumn}
              className="flex items-center space-x-1 px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80"
            >
              <Plus className="w-3 h-3" />
              <span>Add Column</span>
            </button>
            
            <button
              onClick={onSchedule}
              className="flex items-center space-x-1 px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/80"
            >
              <Calendar className="w-3 h-3" />
              <span>Schedule</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
} 