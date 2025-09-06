// Formula Engine for handling spreadsheet calculations with cross-sheet support
export class FormulaEngine {
  constructor(getCellValue) {
    this.getCellValue = (cellRef, sheetRef) => {
    // Ensure we handle both raw row/col and string refs like "B2" or "Sheet1!B2"
    console.log("getCellValue being called with",cellRef,sheetRef)
    let cell = typeof cellRef === 'string'
      ? this.parseCellRef(sheetRef ? `${sheetRef}!${cellRef}` : cellRef)
      : cellRef;

    if (!cell || typeof cell.row !== 'number' || typeof cell.col !== 'number') {
      console.error('[FormulaEngine] Invalid cellRef:', cellRef);
      return '';
    }

    return getCellValue(cell.row, cell.col, cell.sheet);
    };
    this.functions = {
      SUM: this.sum.bind(this),
      AVERAGE: this.average.bind(this),
      MIN: this.min.bind(this),
      MAX: this.max.bind(this),
      COUNT: this.count.bind(this),
      ABS: this.abs.bind(this),
      ROUND: this.round.bind(this),
      SQRT: this.sqrt.bind(this),
      POWER: this.power.bind(this),
      IF: this.ifFunction.bind(this),
    };
  }

  // Convert column letter to number (A=0, B=1, etc.)
  columnToNumber(col) {
    let result = 0;
    for (let i = 0; i < col.length; i++) {
      result = result * 26 + (col.charCodeAt(i) - 'A'.charCodeAt(0) + 1);
    }
    return result - 1;
  }

  // Convert number to column letter (0=A, 1=B, etc.)
  numberToColumn(num) {
    let result = '';
    while (num >= 0) {
      result = String.fromCharCode((num % 26) + 'A'.charCodeAt(0)) + result;
      num = Math.floor(num / 26) - 1;
    }
    return result;
  }

  // Parse cell reference like "A1" or "Sheet1!A1" to {row: 0, col: 0, sheet: 'Sheet1'}
  parseCellRef(ref) {
    
    if (typeof ref !== 'string') return null;
    const cleanRef = ref.trim();
    console.log("received to parse Cell Ref",cleanRef)
    
    // Check for sheet reference (Sheet1!A1)
    let sheetName = this.currentSheet;
    let cellRef = cleanRef;
    
    if (cleanRef.includes('!')) {
      const parts = cleanRef.split('!');
     
      if (parts.length > 2) {
        console.error('Invalid sheet reference format (too many "!"): ', cleanRef);
        return null;
      }
      if (parts.length === 2) {
        sheetName = parts[0].trim();
        cellRef = parts[1].trim();
        
         if (typeof cellRef !== 'string') {
          console.error('Invalid cellRef:', cellRef);
  
          }
      
      }
    }

    console.log("Cellref after split is: ",cellRef, typeof(cellRef))
    
    const match = cellRef.toUpperCase().match(/^([A-Z]+)(\d+)$/);

    console.log("match is:",match, typeof(cellRef))
    if (!match){
       console.error('Invalid cell reference:', cellRef);
        return null;
    }
    
    const col = this.columnToNumber(match[1]);
    const row = parseInt(match[2], 10) - 1;
    console.log("Returning ",row,col,sheetName)
    return { row, col, sheet: sheetName };
  }

  // Parse range like "A1:B3" or "Sheet1!A1:B3" to array of cell references
  parseRange(range) {
    let sheetName = null;
    let rangeRef = range;
    
    // Check for sheet reference
    if (range.includes('!')) {
      const parts = range.split('!');
      if (parts.length === 2) {
        sheetName = parts[0].trim();
        rangeRef = parts[1].trim();
      }
    }
    
    const [start, end] = rangeRef.split(':');
    const startCell = this.parseCellRef(sheetName ? `${sheetName}!${start}` : start);
    const endCell = this.parseCellRef(sheetName ? `${sheetName}!${end}` : end);

    if (!startCell || !endCell) return [];

    const cells = [];
    for (let row = startCell.row; row <= endCell.row; row++) {
      for (let col = startCell.col; col <= endCell.col; col++) {
        cells.push({ row, col, sheet: startCell.sheet });
      }
    }
    return cells;
  }

  // Get values from a range
  getRangeValues(range) {
    const cells = this.parseRange(range);
    return cells.map(cell => {
      const value = this.getCellValue(cell, cell.sheet);
      const numValue = Number(value);
      return isNaN(numValue) ? 0 : numValue;
    });
  }

  // Get cell value with cross-sheet support
  getCellValueWithSheet(cellRef) {
    const cell = this.parseCellRef(cellRef);
    if (!cell) return 0;
    
    const value = this.getCellValue(cell, cell.sheet);
    const numValue = parseFloat(value);
    return isNaN(numValue) ? 0 : numValue;
  }

  parseArguments(argList) {
    console.log("Parsing args:", argList);
    const results = [];

    for (const arg of argList) {
      // Check for cross-sheet range (Sheet1!A1:B2)
      if (/^[A-Za-z0-9_]+![A-Za-z]+\d+:[A-Za-z]+\d+$/.test(arg) || /^[A-Za-z]+\d+:[A-Za-z]+\d+$/.test(arg)) {
        // Range like A1:B2 or Sheet1!A1:B2
        const cells = this.parseRange(arg);
        for (const cell of cells) {
          const val = parseFloat(this.getCellValue(cell, cell.sheet));
          results.push(isNaN(val) ? 0 : val);
        }
      } 
      // Check for cross-sheet cell (Sheet1!A1)
      else if (/^[A-Za-z0-9_]+![A-Za-z]+\d+$/.test(arg) || /^[A-Za-z]+\d+$/.test(arg)) {
        // Single cell like A1 or Sheet1!A1
        const cell = this.parseCellRef(arg);
        if (cell) {
          const val = parseFloat(this.getCellValue(cell, cell.sheet));
          results.push(isNaN(val) ? 0 : val);
        }
      } else {
        // Direct number
        const val = parseFloat(arg);
        results.push(isNaN(val) ? 0 : val);
      }
    }

    return results;
  }

  // Built-in functions
  sum(...args) {
    console.log("SUM received args:", args);
    const values = this.parseArguments(args);
    console.log("sum function evaluates:", values);
    return values.reduce((sum, val) => Number(sum) + Number(val), 0);
  }

  average(...args) {
    const values = this.parseArguments(args);
    console.log("average function evaluates:", values);
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }

  min(...args) {
    const values = this.parseArguments(args);
    console.log("min function evaluates:", values);
    return values.length > 0 ? Math.min(...values) : 0;
  }

  max(...args) {
    const values = this.parseArguments(args);
    console.log("max function evaluates:", values);
    return values.length > 0 ? Math.max(...values) : 0;
  }

  count(...args) {
    const values = this.parseArguments(args);
    console.log("count function evaluates:", values);
    return values.filter(val => val !== 0).length;
  }

  abs(value) {
    return Math.abs(parseFloat(value) || 0);
  }

  round(value, decimals = 0) {
    const num = parseFloat(value) || 0;
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }

  sqrt(value) {
    const num = parseFloat(value) || 0;
    return num >= 0 ? Math.sqrt(num) : NaN;
  }

  power(base, exponent) {
    return Math.pow(parseFloat(base) || 0, parseFloat(exponent) || 0);
  }

  ifFunction(condition, trueValue, falseValue) {
    return condition ? trueValue : falseValue;
  }

  // Evaluate a formula with cross-sheet support
  evaluate(formula) {
    try {
      // Remove leading = sign
      let expression = formula.startsWith('=') ? formula.slice(1).trim() : formula.trim();
      
      console.log('Evaluating expression:', expression);

      // 1. Handle function calls FIRST — case-insensitive
      if (expression.includes('(') && expression.includes(')')) {
      expression = expression.replace(/([A-Za-z]+)\(([^)]*)\)/g, (match, funcName, args) => {
        const func = this.functions[funcName.toUpperCase()];
        if (!func) return '#ERROR!';
        
        const argList = this.splitFunctionArgs(args);
        try {
          console.log(`Calling function ${funcName} with args:`, argList);
          const result = func(...argList);
          return result;
        } catch (err) {
          console.error(`Error in function ${funcName}:`, err);
          return '#ERROR!';
        }
      });
    }

      // 2. Replace any remaining cell references with values (including cross-sheet references)
      // Handle cross-sheet references first (Sheet1!A1, Sheet2!B2, etc.)
      expression = expression.replace(/([A-Za-z0-9_]+)!([A-Z]+\d+)/g, (match, sheetName, cellRef) => {
        console.log('Processing cross-sheet reference:', match, 'Sheet:', sheetName, 'Cell:', cellRef);
        const cell = this.parseCellRef(match);
        
        console.log("cell is ",cell,typeof(cell))
        if (cell) {
          console.log('[FormulaEngine] Resolving cell value for:', cell);
          // Debug the key and sheet data
          const key = `${cell.row}-${cell.col}`;
          console.log('[FormulaEngine] Checking key:', key, 'in sheet:', cell.sheet);
          //const value = this.getCellValue(cell.row, cell.col, cell.sheet);
          const value = this.getCellValue(cell, cell.sheet); // Pass the full cell object and sheet name

          console.log('[FormulaEngine] Value returned:', value, 'Type:', typeof value);
          console.log('Cross-sheet cell value:', value);
          const numValue = parseFloat(value);
          return isNaN(numValue) ? 0 : numValue;
        }
        return match;
      });
      
      // Handle regular cell references (A1, B2, etc.)
      expression = expression.replace(/\b[A-Z]+\d+\b/g, (match) => {
        console.log('Processing regular cell reference:', match);
        const cell = this.parseCellRef(match);
        if (cell) {
          const value = this.getCellValue(cell, cell.sheet);
          console.log('Regular cell value:', value);
          const numValue = parseFloat(value);
          return isNaN(numValue) ? 0 : numValue;
        }
        return match;
      });

      console.log('Final expression before evaluation:', expression);

      // 3. Evaluate the final numeric expression (e.g., "2+3*4")
      const result = this.evaluateExpression(expression);
      console.log('Final result:', result);
      return isNaN(result) ? '#ERROR!' : result;
      
    } catch (error) {
      console.error('Formula evaluation error:', error);
      return '#ERROR!';
    }
  }

  // Parse function arguments
  splitFunctionArgs(argsString) {
    const args = [];
    let current = '';
    let depth = 0;
    
    for (let i = 0; i < argsString.length; i++) {
      const char = argsString[i];
      if (char === '(') depth++;
      else if (char === ')') depth--;
      else if (char === ',' && depth === 0) {
        args.push(current.trim());
        current = '';
        continue;
      }
      current += char;
    }
    args.push(current.trim());
    
    return args;
  }

  // Safe expression evaluation
  evaluateExpression(expr) {
    // Simple expression evaluator for basic math
    try {
      // Remove any non-mathematical characters for safety
      const sanitized = expr.replace(/[^0-9+\-*/.() ]/g, '');
      return Function(`"use strict"; return (${sanitized})`)();
    } catch (error) {
      return NaN;
    }
  }
}