import * as XLSX from 'xlsx'
import { Table, Cell } from '../types'

export function exportTableToExcel(table: Table, filename?: string) {
  if (!table) {
    console.error('No table data to export')
    return
  }

  // Create a new workbook
  const workbook = XLSX.utils.book_new()
  
  // Prepare data for the worksheet
  const worksheetData: any[][] = []
  
  // Add header row (column names)
  const headerRow = table.columns.filter(col => col.isVisible).map(col => col.name)
  worksheetData.push(headerRow)
  
  // Add data rows
  const rowIds = Object.keys(table.rows)
  rowIds.forEach(rowId => {
    const row = table.rows[rowId]
    const rowData: any[] = []
    
    table.columns.forEach(column => {
      if (column.isVisible) {
        const cell = row.find((c: Cell) => c.id === column.id)
        let value = cell?.value || ''
        
        // Format cell value based on column type
        switch (column.dataType) {
          case 'currency':
            value = value ? `$${value}` : ''
            break
          case 'percentage':
            value = value ? `${value}%` : ''
            break
          case 'boolean':
            value = value === 'true' ? 'Yes' : value === 'false' ? 'No' : value
            break
          default:
            value = value
        }
        
        rowData.push(value)
      }
    })
    
    worksheetData.push(rowData)
  })
  
  // Create worksheet from data
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
  
  // Auto-size columns
  const colWidths = headerRow.map((header, index) => {
    let maxWidth = header.length
    
    // Check data rows for max width
    for (let i = 1; i < worksheetData.length; i++) {
      const cellValue = String(worksheetData[i][index] || '')
      maxWidth = Math.max(maxWidth, cellValue.length)
    }
    
    return { wch: Math.min(maxWidth + 2, 50) } // Add padding, max 50 chars
  })
  
  worksheet['!cols'] = colWidths
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, table.name)
  
  // Generate filename
  const defaultFilename = `${table.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`
  const finalFilename = filename || defaultFilename
  
  // Write file
  XLSX.writeFile(workbook, finalFilename)
  
  console.log(`Exported table "${table.name}" to ${finalFilename}`)
} 