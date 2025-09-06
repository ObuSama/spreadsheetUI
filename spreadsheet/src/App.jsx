import React from 'react'
import Spreadsheet from './components/Spreadsheet'
import './App.css'

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>React Spreadsheet POC</h1>
      </header>
      <main>
        <Spreadsheet rows={100} cols={20} />
      </main>
    </div>
  )
}

export default App