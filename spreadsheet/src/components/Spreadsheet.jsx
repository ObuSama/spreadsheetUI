import React, { useState, useCallback, useEffect } from 'react';
import Cell from './Cell';
import FormulaBar from './FormulaBar';
import { FormulaEngine } from '../utils/FormulaEngine';
import './Spreadsheet.css';

const Spreadsheet = ({ rows = 100, cols = 20 }) => {
  const [sheets, setSheets] = useState({
    'Sheet1': { cellData: {}, cellFormulas: {} },
    'Sheet2': { cellData: {}, cellFormulas: {} }
  });
  const [activeSheet, setActiveSheet] = useState('Sheet1');
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });
  const [editingCell, setEditingCell] = useState(null);

  const addSheet = () => {
    const newSheetName = `Sheet${Object.keys(sheets).length + 1}`;
    setSheets(prev => ({
      ...prev,
      [newSheetName]: { cellData: {}, cellFormulas: {} }
    }));
  };
  
  
  // Enhanced getCellValue function that supports cross-sheet references
  const getCellValue = useCallback((row, col, sheetName = activeSheet) => {
    const key = `${row}-${col}`;
    const value = sheets[sheetName]?.cellData[key] ?? '';
    console.log('[getCellValue] Fetching key:', key, 'from sheet:', sheetName, '→', value);
    return value;

  }, [sheets, activeSheet]);

 
  const formulaEngine = new FormulaEngine(getCellValue);
  window.formulaEngine = formulaEngine; // For debugging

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
    setSheets(prev => ({
      ...prev,
      [activeSheet]: {
        ...prev[activeSheet],
        cellData: {
          ...prev[activeSheet].cellData,
          [key]: value
        },
        cellFormulas: (() => {
          const updated = { ...prev[activeSheet].cellFormulas };
          delete updated[key];
          return updated;
        })()
      }
    }));
    
    setEditingCell(null);
  }, [activeSheet]);

  // Handle formula changes
  const handleFormulaChange = useCallback((row, col, formula) => {
    const key = `${row}-${col}`;
    
    if (formula.startsWith('=')) {
      try {
        const result = formulaEngine.evaluate(formula);
        const finalValue = result;

        setSheets(prev => ({
          ...prev,
          [activeSheet]: {
            ...prev[activeSheet],
            cellFormulas: {
              ...prev[activeSheet].cellFormulas,
              [key]: formula
            },
            cellData: {
              ...prev[activeSheet].cellData,
              [key]: finalValue
            }
          }
        }));
      } catch (error) {
        // Handle formula errors
        setSheets(prev => ({
          ...prev,
          [activeSheet]: {
            ...prev[activeSheet],
            cellFormulas: {
              ...prev[activeSheet].cellFormulas,
              [key]: formula
            },
            cellData: {
              ...prev[activeSheet].cellData,
              [key]: '#ERROR!'
            }
          }
        }));
      }
    } else {
      handleValueChange(row, col, formula);
    }
    
    setEditingCell(null);
  }, [formulaEngine, handleValueChange, activeSheet]);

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
    const formula = sheets[activeSheet]?.cellFormulas[key];
    const value = sheets[activeSheet]?.cellData[key];
    
    if (formula) {
      // If there's a formula, show the calculated result
      try {
        console.log("Formula engine is evaluating formuala",formula)
        const result = formulaEngine.evaluate(formula);
        return result;
      } catch (error) {
        return '#ERROR!';
      }
    }
    
    return value || '';
  }, [sheets, activeSheet, formulaEngine]);

  const sheetsToJSON = () => {
  const jsonData = {};

  Object.keys(sheets).forEach(sheetName => {
    const { cellData, cellFormulas } = sheets[sheetName];
    const sheetJSON = {};

    // Merge formulas and values (formula takes precedence)
    Object.keys(cellData).forEach(coord => {
      if (cellFormulas[coord]) {
        sheetJSON[coord] = cellFormulas[coord]; // e.g., "=Sheet2!B2/3"
      } else {
        sheetJSON[coord] = cellData[coord];
      }
    });

    // Add formulas that are not yet in cellData
    Object.keys(cellFormulas).forEach(coord => {
      if (!sheetJSON[coord]) sheetJSON[coord] = cellFormulas[coord];
    });

    jsonData[sheetName] = sheetJSON;
  });

  return jsonData;
  };

  const loadJSONToSheets = (jsonData) => {
  const newSheets = {};

  Object.keys(jsonData).forEach(sheetName => {
    const sheetJSON = jsonData[sheetName];
    const cellData = {};
    const cellFormulas = {};

    Object.keys(sheetJSON).forEach(coord => {
      const val = sheetJSON[coord];
      if (typeof val === "string" && val.startsWith("=")) {
        cellFormulas[coord] = val;  // formula
      } else {
        cellData[coord] = val;      // regular value
      }
    });

    newSheets[sheetName] = { cellData, cellFormulas };
  });

  setSheets(newSheets);
  };

  useEffect(() => {
  fetch("/api/getSpreadsheet")
    .then(res => res.json())
    .then(data => loadJSONToSheets(data));
  }, []);

  const handleSave = () => {
  const jsonData = sheetsToJSON();

  fetch("/api/saveSpreadsheet", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: jsonData })
  }).then(res => res.json())
    .then(result => console.log("Saved", result));
  };

  return (
    <div className="spreadsheet-container">
      {/* Sheet Tabs */}
      <div className="sheet-tabs">
        {Object.keys(sheets).map(sheetName => (
          <button
            key={sheetName}
            className={`sheet-tab ${activeSheet === sheetName ? 'active' : ''}`}
            onClick={() => setActiveSheet(sheetName)}
          >
            {sheetName}
          </button>
        ))}
        <button className="add-sheet-btn" onClick={addSheet}>+</button>
      </div>

      <FormulaBar
        selectedCell={selectedCell}
        cellFormula={sheets[activeSheet]?.cellFormulas[`${selectedCell.row}-${selectedCell.col}`]}
        cellValue={sheets[activeSheet]?.cellData[`${selectedCell.row}-${selectedCell.col}`] || ''}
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
                    value={sheets[activeSheet]?.cellData[key] || ''}
                    formula={sheets[activeSheet]?.cellFormulas[key]}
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