import React, { useState, useRef, useEffect } from 'react';
import './Cell.css';

const Cell = ({ 
  row, 
  col, 
  value, 
  formula,
  isSelected,
  isEditing,
  onValueChange,
  onFormulaChange,
  onCellClick,
  onCellDoubleClick,
  onKeyDown,
  displayValue
}) => {
  const [localValue, setLocalValue] = useState(formula || value || '');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setLocalValue(formula || value || '');
  }, [formula, value]);

  const handleChange = (e) => {
    setLocalValue(e.target.value);
  };

  const handleBlur = () => {
    const trimmedValue = localValue.trim();
    
    if (trimmedValue.startsWith('=')) {
      onFormulaChange(row, col, trimmedValue);
    } else {
      onValueChange(row, col, trimmedValue);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleBlur();
      onKeyDown(e, row, col);
    } else if (e.key === 'Tab') {
      handleBlur();
      onKeyDown(e, row, col);
    } else if (e.key === 'Escape') {
      setLocalValue(formula || value || '');
      onKeyDown(e, row, col);
    } else {
      onKeyDown(e, row, col);
    }
  };

  const cellClass = `cell ${isSelected ? 'selected' : ''} ${isEditing ? 'editing' : ''}`;
  
  return (
    <div 
      className={cellClass}
      onClick={() => onCellClick(row, col)}
      onDoubleClick={() => onCellDoubleClick(row, col)}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="cell-input"
        />
      ) : (
        <span className="cell-content">
          {displayValue !== undefined ? displayValue : (value || '')}
        </span>
      )}
    </div>
  );
};

export default Cell;