import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getColumnLabel(index: number): string {
  let label = ''
  while (index >= 0) {
    label = String.fromCharCode(65 + (index % 26)) + label
    index = Math.floor(index / 26) - 1
  }
  return label
}

export function getCellId(row: number, col: number): string {
  return `${getColumnLabel(col)}${row + 1}`
}

export function parseCellId(cellId: string): { row: number; col: number } {
  const match = cellId.match(/^([A-Z]+)(\d+)$/)
  if (!match) throw new Error('Invalid cell ID format')
  
  const [, colStr, rowStr] = match
  let col = 0
  for (let i = 0; i < colStr.length; i++) {
    col = col * 26 + (colStr.charCodeAt(i) - 64)
  }
  
  return {
    row: parseInt(rowStr) - 1,
    col: col - 1
  }
}

export function evaluateFormula(formula: string, cells: Record<string, string>): string {
  try {
    // Remove the = sign
    const expression = formula.slice(1)
    
    // Replace cell references with their values
    let processedExpression = expression
    const cellRegex = /[A-Z]+\d+/g
    const cellMatches = expression.match(cellRegex) || []
    
    for (const cellRef of cellMatches) {
      const value = cells[cellRef] || '0'
      const numValue = parseFloat(value) || 0
      processedExpression = processedExpression.replace(new RegExp(cellRef, 'g'), numValue.toString())
    }
    
    // Evaluate the expression
    const result = eval(processedExpression)
    return isNaN(result) ? '#ERROR!' : result.toString()
  } catch (error) {
    return '#ERROR!'
  }
} 