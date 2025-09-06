// Formula Engine for handling spreadsheet calculations
export class FormulaEngine {
  constructor(getCellValue) {
    this.getCellValue = getCellValue;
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

  // Parse cell reference like "A1" to {row: 0, col: 0}
  parseCellRef(ref) {
  if (typeof ref !== 'string') return null;
  const cleanRef = ref.trim().toUpperCase();
  const match = cleanRef.match(/^([A-Z]+)(\d+)$/);
  if (!match) return null;
  
  const col = this.columnToNumber(match[1]);
  const row = parseInt(match[2], 10) - 1;
  return { row, col };
}


  // Parse range like "A1:B3" to array of cell references
 parseRange(range) {
  const [start, end] = range.split(':');
  //console.log('parseRange called with:', start, end);
  const startCell = this.parseCellRef(start);
  const endCell = this.parseCellRef(end);
  //console.log('Parsed start:', startCell, 'Parsed end:', endCell);

  if (!startCell || !endCell) return [];

  const cells = [];
  for (let row = startCell.row; row <= endCell.row; row++) {
    for (let col = startCell.col; col <= endCell.col; col++) {
      cells.push({ row, col });
    }
  }
  //console.log('Cells in range:', cells);
  return cells;
}



  // Get values from a range
  getRangeValues(range) {
    //console.log("getRangeValues called with:", range);
    const cells = this.parseRange(range);
    return cells.map(cell => {
      const value = this.getCellValue(cell.row, cell.col);
      //const numValue = parseFloat(value);
      const numValue = Number(value);
      
      return isNaN(numValue) ? 0 : numValue;
    });
  }

  parseArguments(argList) {
  
  console.log("Parsing args:", argList);

  const results = [];

  for (const arg of argList) {
    if (/^[A-Za-z]+\d+:[A-Za-z]+\d+$/.test(arg)) {
      // Range like A1:B2
      const cells = this.parseRange(arg);
      for (const cell of cells) {
        const val = parseFloat(this.getCellValue(cell.row, cell.col));
        results.push(isNaN(val) ? 0 : val);
      }
    } else if (/^[A-Za-z]+\d+$/.test(arg)) {
      // Single cell like A1
      const cell = this.parseCellRef(arg);
      if (cell) {
        const val = parseFloat(this.getCellValue(cell.row, cell.col));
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
  console.log("sum function evaluates:"+values)
  //print("values evaled:",values)
  return values.reduce((sum, val) => Number(sum) + Number(val), 0);
  }

  average(...args) {
    const values = this.parseArguments(args);
    console.log("average function evaluates:"+values)
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }

  min(...args) {
    const values = this.parseArguments(args);
    console.log("min function evaluates:"+values)
    return values.length > 0 ? Math.min(...values) : 0;
  }

  max(...args) {
    const values = this.parseArguments(args);
    console.log("max function evaluates:"+values)
    return values.length > 0 ? Math.max(...values) : 0;
  }

  count(...args) {
    const values = this.parseArguments(args);
    console.log("count function evaluates:"+values)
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

  // Evaluate a formula
  evaluate(formula) {
  try {
    // Remove leading = sign
    let expression = formula.startsWith('=') ? formula.slice(1).trim() : formula.trim();

    // 1. Handle function calls FIRST — pass raw args like "B2:B3" to SUM, AVERAGE, etc.
    // 1. Handle function calls FIRST — case-insensitive
    expression = expression.replace(/([A-Za-z]+)\(([^)]*)\)/g, (match, funcName, args) => {
      const func = this.functions[funcName.toUpperCase()];
      if (!func) return '#ERROR!';
      
      const argList = this.splitFunctionArgs(args);
      try {
        console.log(`Calling function ${funcName} with args:`, argList);

        const result = func(...argList);
        //const result = func(args);
        return result;
      } catch (err) {
        console.error(`Error in function ${funcName}:`, err);
        return '#ERROR!';
      }
    });


    // 2. Replace any remaining cell references with values (outside of function calls)
    expression = expression.replace(/[A-Z]+\d+/g, (match) => {
      const cell = this.parseCellRef(match);
      if (cell) {
        const value = this.getCellValue(cell.row, cell.col);
        const numValue = parseFloat(value);
        return isNaN(numValue) ? 0 : numValue;
      }
      return match;
    });

    // 3. Evaluate the final numeric expression (e.g., "2+3*4")
    const result = this.evaluateExpression(expression);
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
    // Replace this with a more robust parser for production use
    try {
      // Remove any non-mathematical characters for safety
      const sanitized = expr.replace(/[^0-9+\-*/.() ]/g, '');
      return Function(`"use strict"; return (${sanitized})`)();
    } catch (error) {
      return NaN;
    }
  }
}