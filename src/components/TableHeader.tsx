import React, { useState, useRef, useEffect } from 'react'
import { Table } from '../types'
import { cn } from '../lib/utils'
import { 
  Play, 
  ChevronDown, 
  Plus, 
  Calendar,
  FileText,
  Edit3,
  HelpCircle,
  Loader2,
  Download
} from 'lucide-react'

interface TableHeaderProps {
  table: Table | null
  onRunTable: () => void
  onAddRows: () => void
  onAddColumn: () => void
  onSchedule: () => void
  onExportExcel: () => void
  isRunning?: boolean
  runningProgress?: { current: number; total: number } | null
}

export default function TableHeader({
  table,
  onRunTable,
  onAddRows,
  onAddColumn,
  onSchedule,
  onExportExcel,
  isRunning = false,
  runningProgress = null
}: TableHeaderProps) {
  const [showFileMenu, setShowFileMenu] = useState(false)
  const fileMenuRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fileMenuRef.current && !fileMenuRef.current.contains(event.target as Node)) {
        setShowFileMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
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
              disabled={isRunning}
              className={cn(
                "flex items-center space-x-2 px-4 py-2 rounded transition-colors",
                isRunning 
                  ? "bg-gray-400 text-white cursor-not-allowed" 
                  : "bg-green-600 text-white hover:bg-green-700"
              )}
            >
              {isRunning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span>{isRunning ? 'Running...' : 'Run Table'}</span>
              {!isRunning && <ChevronDown className="w-4 h-4" />}
            </button>
            
            {/* Progress indicator */}
            {isRunning && runningProgress && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg p-3 shadow-lg z-50">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Processing rows...</span>
                  <span>{runningProgress.current} / {runningProgress.total}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(runningProgress.current / runningProgress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Menu Buttons */}
          <div className="flex items-center space-x-1">
            <div className="relative" ref={fileMenuRef}>
              <button 
                onClick={() => setShowFileMenu(!showFileMenu)}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded flex items-center space-x-1"
              >
                <FileText className="w-3 h-3" />
                <span>File</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              
              {/* File Dropdown Menu */}
              {showFileMenu && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[160px]">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        onExportExcel()
                        setShowFileMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export to Excel</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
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