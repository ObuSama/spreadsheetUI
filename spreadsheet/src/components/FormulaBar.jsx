import React, { useState, useEffect } from 'react';
import './FormulaBar.css';

const FormulaBar = ({ selectedCell, cellFormula, cellValue, onFormulaChange }) => {
  const [formulaText, setFormulaText] = useState('');

  useEffect(() => {
    setFormulaText(cellFormula || cellValue || '');
  }, [cellFormula, cellValue, selectedCell]);

  const handleChange = (e) => {
    setFormulaText(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (selectedCell) {
        const { row, col } = selectedCell;
        if (formulaText.trim().startsWith('=')) {
          onFormulaChange(row, col, formulaText.trim());
        } else {
          onFormulaChange(row, col, formulaText.trim());
        }
      }
    }
  };

  const cellReference = selectedCell 
    ? `${String.fromCharCode(65 + selectedCell.col)}${selectedCell.row + 1}` 
    : '';

  return (
    <div className="formula-bar">
      <div className="cell-reference">
        <input 
          type="text" 
          value={cellReference} 
          readOnly 
          className="cell-ref-input"
        />
      </div>
      <div className="formula-input-container">
        <input
          type="text"
          value={formulaText}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Enter value or formula (start with =)"
          className="formula-input"
        />
      </div>
      <div className="formula-functions">
        <div className="function-help">
          <strong>Available Functions:</strong>
          <span>SUM, AVERAGE, MIN, MAX, COUNT, ABS, ROUND, SQRT, POWER, IF</span>
        </div>
      </div>
    </div>
  );
};

export default FormulaBar;