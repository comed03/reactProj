import React, { useState } from 'react'
import DynamicFormBuilder from './components/DynamicFormBuilder'
import CommentsTable from './components/CommentsTable'

export default function App() {
  const [tab, setTab] = useState('form')

  return (
    <div className="container">
      <header className="header">
        <div className="brand">⚡ React Assignment — Vite</div>
        <nav className="nav">
          <button className={tab==='form' ? 'active' : ''} onClick={()=>setTab('form')}>Dynamic Form Builder</button>
          <button className={tab==='grid' ? 'active' : ''} onClick={()=>setTab('grid')}>Data Grid (JSONPlaceholder)</button>
        </nav>
      </header>

      {tab === 'form' ? <DynamicFormBuilder /> : <CommentsTable />}
    </div>
  )
}
