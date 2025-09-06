import React, { useState, useCallback, useEffect } from 'react';
import Cell from './Cell';
import FormulaBar from './FormulaBar';
import { FormulaEngine } from '../utils/FormulaEngine';
import './Spreadsheet.css';

const Spreadsheet = ({ rows = 100, cols = 20 }) => {
  const [cellData, setCellData] = useState({});
  const [cellFormulas, setCellFormulas] = useState({});
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });
  const [editingCell, setEditingCell] = useState(null);

  
  // Initialize formula engine
  const getCellValue = useCallback((row, col) => {
    const key = `${row}-${col}`;
    return cellData[key] || '';
  }, [cellData]);

  const formulaEngine = new FormulaEngine(getCellValue);
  window.formulaEngine = formulaEngine; // Add this line
  

  // Generate column headers (A, B, C, ...)
  const getColumnHeader = (index) => {
    let result = '';
    while (index >= 0) {
      result = String.fromCharCode((index % 26) + 65) + result;
      index = Math.floor(index / 26) - 1;
    }
    return result;
  };

  // Handle cell value changes
  const handleValueChange = useCallback((row, col, value) => {
    const key = `${row}-${col}`;
    setCellData(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Remove formula if setting a direct value
    setCellFormulas(prev => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
    
    setEditingCell(null);
  }, []);

  // Handle formula changes
  const handleFormulaChange = useCallback((row, col, formula) => {
    const key = `${row}-${col}`;
    
    if (formula.startsWith('=')) {
      setCellFormulas(prev => ({
        ...prev,
        [key]: formula
      }));
      
      // Calculate and store the result
      console.log("Evaluating formula:", formula); // Add debug
      const result = formulaEngine.evaluate(formula);
      // Coerce to number if it's numeric
      console.log("Formula result:", result); // Add debug
      //const finalValue = isNaN(result) ? result : Number(result);
      const finalValue = result;

      setCellData(prev => ({
        ...prev,
        [key]: finalValue
      }));
    } else {
      // Direct value, not a formula
      handleValueChange(row, col, formula);
    }
    
    setEditingCell(null);
  }, [formulaEngine, handleValueChange]);

  // Handle cell click
  const handleCellClick = useCallback((row, col) => {
    setSelectedCell({ row, col });
    setEditingCell(null);
  }, []);

  // Handle cell double click
  const handleCellDoubleClick = useCallback((row, col) => {
    setSelectedCell({ row, col });
    setEditingCell({ row, col });
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e, row, col) => {
    // Only handle navigation if we're not currently editing
    if (!editingCell || (editingCell.row !== row || editingCell.col !== col)) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const nextRow = Math.max(row - 1, 0);
        setSelectedCell({ row: nextRow, col });
        setEditingCell(null);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextRow = Math.min(row + 1, rows - 1);
        setSelectedCell({ row: nextRow, col });
        setEditingCell(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextCol = Math.max(col - 1, 0);
        setSelectedCell({ row, col: nextCol });
        setEditingCell(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextCol = Math.min(col + 1, cols - 1);
        setSelectedCell({ row, col: nextCol });
        setEditingCell(null);
      }
    }
    
    if (e.key === 'Enter') {
      e.preventDefault();
      if (editingCell && editingCell.row === row && editingCell.col === col) {
        // Finish editing and move down
        const nextRow = Math.min(row + 1, rows - 1);
        setSelectedCell({ row: nextRow, col });
        setEditingCell(null);
      } else {
        // Start editing current cell
        setEditingCell({ row, col });
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const nextCol = e.shiftKey ? Math.max(col - 1, 0) : Math.min(col + 1, cols - 1);
      setSelectedCell({ row, col: nextCol });
      setEditingCell(null);
    } else if (e.key === 'Escape') {
      setEditingCell(null);
    } else if (e.key === 'F2') {
      e.preventDefault();
      setEditingCell({ row, col });
    }
  }, [rows, cols, editingCell]);

  // Handle keyboard events for the entire spreadsheet
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      // Only handle global keys if we're not editing and not focused on an input
      if (!editingCell && document.activeElement.tagName !== 'INPUT') {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          const nextRow = Math.max(selectedCell.row - 1, 0);
          setSelectedCell({ row: nextRow, col: selectedCell.col });
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          const nextRow = Math.min(selectedCell.row + 1, rows - 1);
          setSelectedCell({ row: nextRow, col: selectedCell.col });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const nextCol = Math.max(selectedCell.col - 1, 0);
          setSelectedCell({ row: selectedCell.row, col: nextCol });
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          const nextCol = Math.min(selectedCell.col + 1, cols - 1);
          setSelectedCell({ row: selectedCell.row, col: nextCol });
        } else if (e.key === 'Enter' || e.key === 'F2') {
          e.preventDefault();
          setEditingCell(selectedCell);
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // Start editing with the typed character
          e.preventDefault();
          setEditingCell(selectedCell);
        }
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [selectedCell, editingCell, rows, cols]);

  // Get display value for a cell
  const getCellDisplayValue = useCallback((row, col) => {
    const key = `${row}-${col}`;
    const formula = cellFormulas[key];
    const value = cellData[key];
    
    if (formula) {
      // If there's a formula, show the calculated result
      const result = formulaEngine.evaluate(formula);
      return result;
    }
    
    return value || '';
  }, [cellData, cellFormulas, formulaEngine]);

  // Get the current cell's formula or value for the formula bar
  const getCurrentCellFormula = () => {
    const key = `${selectedCell.row}-${selectedCell.col}`;
    return cellFormulas[key] || cellData[key] || '';
  };

  const getCurrentCellValue = () => {
    const key = `${selectedCell.row}-${selectedCell.col}`;
    return cellData[key] || '';
  };
  

  return (
    <div className="spreadsheet-container">
      <FormulaBar
        selectedCell={selectedCell}
        cellFormula={cellFormulas[`${selectedCell.row}-${selectedCell.col}`]}
        cellValue={cellData[`${selectedCell.row}-${selectedCell.col}`]}
        onFormulaChange={handleFormulaChange}
      />
      
      <div className="spreadsheet">
        <div className="spreadsheet-grid">
          {/* Top-left corner cell */}
          <div className="cell header-cell corner-cell"></div>
          
          {/* Column headers */}
          {Array.from({ length: cols }, (_, colIndex) => (
            <div key={`col-header-${colIndex}`} className="cell header-cell col-header">
              {getColumnHeader(colIndex)}
            </div>
          ))}
          
          {/* Rows */}
          {Array.from({ length: rows }, (_, rowIndex) => (
            <React.Fragment key={`row-${rowIndex}`}>
              {/* Row header */}
              <div className="cell header-cell row-header">
                {rowIndex + 1}
              </div>
              
              {/* Row cells */}
              {Array.from({ length: cols }, (_, colIndex) => {
                const key = `${rowIndex}-${colIndex}`;
                const isSelected = selectedCell.row === rowIndex && selectedCell.col === colIndex;
                const isEditing = editingCell && editingCell.row === rowIndex && editingCell.col === colIndex;
                
                return (
                  <Cell
                    key={key}
                    row={rowIndex}
                    col={colIndex}
                    value={cellData[key] || ''}
                    formula={cellFormulas[key]}
                    displayValue={getCellDisplayValue(rowIndex, colIndex)}
                    isSelected={isSelected}
                    isEditing={isEditing}
                    onValueChange={handleValueChange}
                    onFormulaChange={handleFormulaChange}
                    onCellClick={handleCellClick}
                    onCellDoubleClick={handleCellDoubleClick}
                    onKeyDown={handleKeyDown}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Spreadsheet;