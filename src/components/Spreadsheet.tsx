import React, { useState, useCallback, useEffect } from 'react'
import { SpreadsheetData, Table, Column, Cell } from '../types'
import { cn } from '../lib/utils'
import TableSidebar from './TableSidebar'
import TableHeader from './TableHeader'
import DataTable from './DataTable'
import { Sun, Moon } from 'lucide-react'
import { queryChatGPT, ProcessedResponse } from '../services/chatgpt'
import { exportTableToExcel } from '../lib/excel-export'

const INITIAL_COLUMNS: Column[] = [
  { id: 'company', name: 'Company', dataType: 'text', width: 200, isVisible: true },
  { id: 'capacity', name: 'Manufacturing Capacity Utilization', dataType: 'percentage', width: 250, isVisible: true },
  { id: 'expansion', name: 'Is the company looking to add manufacturing capacity?', dataType: 'text', width: 300, isVisible: true },
  { id: 'revenue', name: 'Revenue', dataType: 'currency', width: 150, isVisible: true }
]

const SAMPLE_DATA = {
  'row-1': [
    { id: 'company', value: 'AGC', isEditing: false },
    { id: 'capacity', value: '99', isEditing: false, source: '1' },
    { id: 'expansion', value: 'Yes, AGC is expanding its manufacturing capacity in areas such as fluorochemical products, plasmid DNA,', isEditing: false },
    { id: 'revenue', value: '2070.00B', isEditing: false, source: '1' }
  ],
  'row-2': [
    { id: 'company', value: 'American Elements', isEditing: false },
    { id: 'capacity', value: 'not available in the provided', isEditing: false },
    { id: 'expansion', value: 'No', isEditing: false },
    { id: 'revenue', value: '563.00M', isEditing: false, source: '2' }
  ],
  'row-3': [
    { id: 'company', value: 'American Pacific', isEditing: false },
    { id: 'capacity', value: 'not available in the provided', isEditing: false },
    { id: 'expansion', value: 'Yes', isEditing: false },
    { id: 'revenue', value: 'I cannot provide the revenue...', isEditing: false }
  ],
  'row-4': [
    { id: 'company', value: 'AMVAC Chemical', isEditing: false },
    { id: 'capacity', value: '69', isEditing: false, source: '1' },
    { id: 'expansion', value: 'No', isEditing: false },
    { id: 'revenue', value: '43.46B', isEditing: false, source: '3' }
  ],
  'row-5': [
    { id: 'company', value: 'Changzhou Sunlight', isEditing: false },
    { id: 'capacity', value: '86', isEditing: false, source: '1' },
    { id: 'expansion', value: 'Yes', isEditing: false },
    { id: 'revenue', value: '586.53B', isEditing: false, source: '1' }
  ],
  'row-6': [
    { id: 'company', value: 'Chemplast Sanmar Limited', isEditing: false },
    { id: 'capacity', value: 'not specified', isEditing: false },
    { id: 'expansion', value: 'No', isEditing: false },
    { id: 'revenue', value: 'I cannot provide an answer without reliable data.', isEditing: false }
  ],
  'row-7': [
    { id: 'company', value: 'Croda', isEditing: false },
    { id: 'capacity', value: 'not available in the provided', isEditing: false },
    { id: 'expansion', value: 'Yes', isEditing: false },
    { id: 'revenue', value: 'Processing...', isEditing: false }
  ],
  'row-8': [
    { id: 'company', value: 'Daicel', isEditing: false },
    { id: 'capacity', value: 'not available in the provided', isEditing: false },
    { id: 'expansion', value: 'No', isEditing: false },
    { id: 'revenue', value: 'not available', isEditing: false }
  ]
}

export default function Spreadsheet() {
  const [data, setData] = useState<SpreadsheetData>({
    tables: {},
    currentTableId: null,
    selectedCell: null,
    dimensions: { rows: 50, cols: 26 }
  })
  
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Toggle dark mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  // Initialize with sample data
  useEffect(() => {
    const sampleTable: Table = {
      id: 'table-1',
      name: 'Untitled Table',
      columns: INITIAL_COLUMNS,
      rows: SAMPLE_DATA,
      selectedRows: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    setData(prev => ({
      ...prev,
      tables: { [sampleTable.id]: sampleTable },
      currentTableId: sampleTable.id
    }))
  }, [])

  const currentTable = data.currentTableId ? data.tables[data.currentTableId] : null

  const handleTableSelect = useCallback((tableId: string) => {
    setData(prev => ({ ...prev, currentTableId: tableId }))
  }, [])

  const handleAddTable = useCallback(() => {
    const newTableId = `table-${Date.now()}`
    const initialRowId = `row-${Date.now()}`
    
    const initialColumns: Column[] = [
      { id: 'column-1', name: 'Column 1', dataType: 'text', width: 200, isVisible: true }
    ]
    
    // Create initial row with empty cells for each column
    const initialRow = initialColumns.map(column => ({
      id: column.id,
      value: '',
      isEditing: false
    }))
    
    const newTable: Table = {
      id: newTableId,
      name: 'Untitled Table',
      columns: initialColumns,
      rows: {
        [initialRowId]: initialRow
      },
      selectedRows: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    setData(prev => ({
      ...prev,
      tables: { ...prev.tables, [newTableId]: newTable },
      currentTableId: newTableId
    }))
  }, [])

  const handleDeleteTable = useCallback((tableId: string) => {
    setData(prev => {
      const newTables = { ...prev.tables }
      delete newTables[tableId]
      
      let newCurrentTableId = prev.currentTableId
      if (prev.currentTableId === tableId) {
        const remainingTableIds = Object.keys(newTables)
        newCurrentTableId = remainingTableIds.length > 0 ? remainingTableIds[0] : null
      }

      return {
        ...prev,
        tables: newTables,
        currentTableId: newCurrentTableId
      }
    })
  }, [])

  const handleRenameTable = useCallback((tableId: string, newName: string) => {
    setData(prev => ({
      ...prev,
      tables: {
        ...prev.tables,
        [tableId]: {
          ...prev.tables[tableId],
          name: newName,
          updatedAt: new Date()
        }
      }
    }))
  }, [])

  const handleCellChange = useCallback((rowId: string, columnId: string, value: string) => {
    if (!data.currentTableId) return

    console.log('Changing cell:', { rowId, columnId, value })

    setData(prev => {
      const currentTable = prev.tables[data.currentTableId!]
      if (!currentTable) return prev

      console.log('Current table rows:', currentTable.rows)
      console.log('Existing row:', currentTable.rows[rowId])

      const updatedRow = currentTable.rows[rowId]?.map((cell: Cell) =>
        cell.id === columnId ? { ...cell, value } : cell
      ) || [{ id: columnId, value, isEditing: false }]

      console.log('Updated row:', updatedRow)

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTable,
            rows: {
              ...currentTable.rows,
              [rowId]: updatedRow
            },
            updatedAt: new Date()
          }
        }
      }
    })
  }, [data.currentTableId])

  const handleRowSelect = useCallback((rowId: string, selected: boolean) => {
    if (!data.currentTableId) return

    setData(prev => {
      const currentTable = prev.tables[data.currentTableId!]
      if (!currentTable) return prev

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTable,
            selectedRows: selected
              ? [...currentTable.selectedRows, rowId]
              : currentTable.selectedRows.filter((id: string) => id !== rowId)
          }
        }
      }
    })
  }, [data.currentTableId])

  const handleSelectAllRows = useCallback((selected: boolean) => {
    if (!data.currentTableId) return

    setData(prev => {
      const currentTable = prev.tables[data.currentTableId!]
      if (!currentTable) return prev

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTable,
            selectedRows: selected ? Object.keys(currentTable.rows) : []
          }
        }
      }
    })
  }, [data.currentTableId])

  const handleAddColumn = useCallback(() => {
    if (!data.currentTableId) return ''

    const newColumnId = `column-${Date.now()}`

    setData(prev => {
      const currentTable = prev.tables[data.currentTableId!]
      if (!currentTable) return prev

      const newColumn: Column = {
        id: newColumnId,
        name: '', // Start with empty name
        dataType: 'text',
        width: 200,
        isVisible: true
      }

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTable,
            columns: [...currentTable.columns, newColumn],
            rows: Object.fromEntries(
              Object.entries(currentTable.rows).map(([rowId, cells]) => [
                rowId,
                [...cells, { id: newColumnId, value: '', isEditing: false }]
              ])
            ),
            updatedAt: new Date()
          }
        }
      }
    })

    return newColumnId
  }, [data.currentTableId])

  const handleAddRow = useCallback(() => {
    if (!data.currentTableId) return

    setData(prev => {
      const currentTable = prev.tables[data.currentTableId!]
      if (!currentTable) return prev

      const newRowId = `row-${Date.now()}`
      const newRow = currentTable.columns.map(column => ({
        id: column.id,
        value: '',
        isEditing: false
      }))

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTable,
            rows: {
              ...currentTable.rows,
              [newRowId]: newRow
            },
            updatedAt: new Date()
          }
        }
      }
    })
  }, [data.currentTableId])

  const handleCellSelect = useCallback((cellId: string) => {
    setData(prev => ({ ...prev, selectedCell: cellId }))
  }, [])

  const handleColumnNameChange = useCallback((columnId: string, newName: string) => {
    if (!data.currentTableId) return

    setData(prev => {
      const currentTable = prev.tables[data.currentTableId!]
      if (!currentTable) return prev

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTable,
            columns: currentTable.columns.map(col =>
              col.id === columnId ? { ...col, name: newName } : col
            ),
            updatedAt: new Date()
          }
        }
      }
    })
  }, [data.currentTableId])

  const [isRunning, setIsRunning] = useState(false)
  const [runningProgress, setRunningProgress] = useState<{ current: number; total: number } | null>(null)

  const handleRunTable = useCallback(async () => {
    if (!currentTable || isRunning) return

    setIsRunning(true)
    setRunningProgress({ current: 0, total: 0 })

    try {
      const rowIds = Object.keys(currentTable.rows)
      const columnsToProcess = currentTable.columns.slice(1) // Skip first column (context)
      
      setRunningProgress({ current: 0, total: rowIds.length * columnsToProcess.length })

      for (let rowIndex = 0; rowIndex < rowIds.length; rowIndex++) {
        const rowId = rowIds[rowIndex]
        const contextCell = currentTable.rows[rowId]?.find(cell => cell.id === currentTable.columns[0].id)
        const context = contextCell?.value || ''

        if (!context) continue

        for (let colIndex = 1; colIndex < currentTable.columns.length; colIndex++) {
          const column = currentTable.columns[colIndex]
          const question = column.name

          try {
            const response = await queryChatGPT(context, question, column.dataType)
            
            setData(prev => {
              const currentTableData = prev.tables[data.currentTableId!]
              if (!currentTableData) return prev

              return {
                ...prev,
                tables: {
                  ...prev.tables,
                  [data.currentTableId!]: {
                    ...currentTableData,
                    rows: {
                      ...currentTableData.rows,
                      [rowId]: currentTableData.rows[rowId].map(cell =>
                        cell.id === column.id ? { 
                          ...cell, 
                          value: response.text, 
                          source: 'AI',
                          references: response.references
                        } : cell
                      )
                    },
                    updatedAt: new Date()
                  }
                }
              }
            })

            setRunningProgress(prev => prev ? { 
              current: prev.current + 1, 
              total: prev.total 
            } : null)

          } catch (error) {
            console.error(`Error processing row ${rowId}, column ${column.id}:`, error)
            
            // Set error message in cell
            setData(prev => {
              const currentTableData = prev.tables[data.currentTableId!]
              if (!currentTableData) return prev

              return {
                ...prev,
                tables: {
                  ...prev.tables,
                  [data.currentTableId!]: {
                    ...currentTableData,
                    rows: {
                      ...currentTableData.rows,
                      [rowId]: currentTableData.rows[rowId].map(cell =>
                        cell.id === column.id ? { ...cell, value: 'Error: Unable to generate response', source: 'Error' } : cell
                      )
                    },
                    updatedAt: new Date()
                  }
                }
              }
            })

            setRunningProgress(prev => prev ? { 
              current: prev.current + 1, 
              total: prev.total 
            } : null)
          }
        }
      }
    } catch (error) {
      console.error('Error running table:', error)
    } finally {
      setIsRunning(false)
      setRunningProgress(null)
    }
  }, [currentTable, isRunning, data.currentTableId])

  const handleSchedule = useCallback(() => {
    console.log('Scheduling table:', currentTable?.name)
    // Add your scheduling logic here
  }, [currentTable])

  const handleExportExcel = useCallback(() => {
    if (currentTable) {
      exportTableToExcel(currentTable)
    } else {
      console.warn('No table selected for export')
    }
  }, [currentTable])

  const handleColumnDataTypeChange = useCallback((columnId: string, newDataType: 'text' | 'number' | 'currency' | 'percentage' | 'boolean') => {
    if (!currentTable) return

    setData(prev => {
      const currentTableData = prev.tables[data.currentTableId!]
      if (!currentTableData) return prev

      return {
        ...prev,
        tables: {
          ...prev.tables,
          [data.currentTableId!]: {
            ...currentTableData,
            columns: currentTableData.columns.map(col =>
              col.id === columnId ? { ...col, dataType: newDataType } : col
            ),
            updatedAt: new Date()
          }
        }
      }
    })
  }, [currentTable, data.currentTableId])

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Header */}
      <div className="border-b border-border bg-card">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-2xl font-bold text-foreground">Slates</h1>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded hover:bg-accent"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <TableSidebar
          tables={data.tables}
          currentTableId={data.currentTableId}
          onTableSelect={handleTableSelect}
          onAddTable={handleAddTable}
          onDeleteTable={handleDeleteTable}
          onRenameTable={handleRenameTable}
        />

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Table Header */}
          <TableHeader
            table={currentTable}
            onRunTable={handleRunTable}
            onAddRows={handleAddRow}
            onAddColumn={handleAddColumn}
            onSchedule={handleSchedule}
            onExportExcel={handleExportExcel}
            isRunning={isRunning}
            runningProgress={runningProgress}
          />

          {/* Data Table */}
          <DataTable
            table={currentTable}
            onCellChange={handleCellChange}
            onRowSelect={handleRowSelect}
            onSelectAllRows={handleSelectAllRows}
            onAddColumn={handleAddColumn}
            onAddRow={handleAddRow}
            selectedCell={data.selectedCell}
            onCellSelect={handleCellSelect}
            onColumnNameChange={handleColumnNameChange}
            onColumnDataTypeChange={handleColumnDataTypeChange}
            isRunning={isRunning}
          />
        </div>
      </div>
    </div>
  )
} 