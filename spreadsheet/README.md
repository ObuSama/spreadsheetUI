# React Spreadsheet POC

A proof-of-concept spreadsheet application built with Vite and React, featuring Excel-like functionality with editable cells, formula support, and cell referencing.

## Features

### Core Functionality
- **100x20 Matrix**: A spreadsheet grid with 100 rows and 20 columns
- **Editable Cells**: Click to select, double-click or press F2 to edit
- **Multiple Data Types**: Support for strings, integers, and floating-point numbers
- **Cell References**: Reference other cells using standard notation (A1, B2, etc.)
- **Formula Support**: Enter formulas starting with "=" to perform calculations

### Built-in Functions
- **SUM(range)**: Sum values in a range (e.g., =SUM(A1:A10))
- **AVERAGE(range)**: Calculate average of values in a range
- **MIN(range)**: Find minimum value in a range
- **MAX(range)**: Find maximum value in a range
- **COUNT(range)**: Count non-zero values in a range
- **ABS(value)**: Absolute value of a number
- **ROUND(value, decimals)**: Round a number to specified decimal places
- **SQRT(value)**: Square root of a number
- **POWER(base, exponent)**: Raise base to the power of exponent
- **IF(condition, trueValue, falseValue)**: Conditional logic

### User Interface
- **Formula Bar**: Shows the current cell reference and allows formula editing
- **Keyboard Navigation**: Use arrow keys, Enter, Tab for navigation
- **Cell Selection**: Visual indication of selected cells
- **Responsive Design**: Works on both desktop and mobile devices
- **Dark Mode Support**: Automatic dark/light theme detection

## Project Structure

```
src/
├── components/
│   ├── Cell.jsx              # Individual cell component
│   ├── Cell.css              # Cell styling
│   ├── Spreadsheet.jsx       # Main spreadsheet component
│   ├── Spreadsheet.css       # Spreadsheet layout and styling
│   ├── FormulaBar.jsx        # Formula input and display component
│   └── FormulaBar.css        # Formula bar styling
├── utils/
│   └── FormulaEngine.js      # Formula parsing and evaluation engine
├── App.jsx                   # Main application component
├── App.css                   # Application styling
├── main.jsx                  # React entry point
└── index.css                 # Global styles
```

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone or create the project directory
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage Examples

### Basic Data Entry
- Click on a cell to select it
- Double-click or press F2 to edit
- Type a value (text, number) and press Enter

### Formulas
- Start with "=" to create a formula
- Reference cells: `=A1+B1`
- Use functions: `=SUM(A1:A10)`
- Combine operations: `=AVERAGE(A1:A5)*2`

### Navigation
- **Arrow Keys**: Move selection
- **Enter**: Move down one row
- **Tab**: Move right one column (Shift+Tab for left)
- **F2**: Edit current cell
- **Escape**: Cancel editing

## Technical Details

### Formula Engine
The `FormulaEngine` class handles:
- Cell reference parsing (A1, B2, etc.)
- Range parsing (A1:B10)
- Function evaluation
- Mathematical expression parsing
- Circular reference prevention

### State Management
- Cell data stored in React state
- Separate tracking of formulas vs. computed values
- Real-time recalculation when dependencies change

### Performance Considerations
- Efficient grid rendering using CSS Grid
- Minimal re-renders through React optimization
- Lazy evaluation of formulas

## Browser Compatibility
- Modern browsers supporting ES6+ features
- CSS Grid support required
- No external dependencies beyond React

## Limitations
- Basic expression parser (production would need more robust parsing)
- No circular reference detection
- Limited to 100x20 grid (configurable in component props)
- No data persistence (values lost on page refresh)

## Future Enhancements
- File import/export (CSV, Excel)
- More built-in functions
- Chart creation
- Data validation
- Undo/redo functionality
- Multi-cell selection
- Copy/paste support
- Formatting options

## License
This is a proof-of-concept project for demonstration purposes.