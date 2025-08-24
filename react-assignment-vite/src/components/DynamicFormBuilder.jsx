import React, { useMemo, useState } from 'react'

const EMPTY_FIELD = { label: '', name: '', type: 'text', required: false, options: '' }

function renderField(field, value, onChange) {
  const common = {
    id: field.name,
    name: field.name,
    required: field.required,
    className: 'input',
    value: value ?? '',
    onChange: (e) => onChange(field.name, e.target.value),
  }
  switch (field.type) {
    case 'number':
      return <input type="number" {...common} />
    case 'date':
      return <input type="date" {...common} />
    case 'dropdown':
      return (
        <select {...common}>
          <option value="">Select...</option>
          {(field.options || '').split(',').map(opt => opt.trim()).filter(Boolean).map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )
    default:
      return <input type="text" {...common} />
  }
}

export default function DynamicFormBuilder() {
  const [fields, setFields] = useState([
    { label: 'Full Name', name: 'fullName', type: 'text', required: true },
    { label: 'Age', name: 'age', type: 'number' },
    { label: 'Start Date', name: 'startDate', type: 'date' },
    { label: 'Department', name: 'department', type: 'dropdown', options: 'Engineering, Product, Design, QA' },
  ])
  const [draft, setDraft] = useState(EMPTY_FIELD)
  const [values, setValues] = useState({})
  const [submitted, setSubmitted] = useState(null)
  const [schemaError, setSchemaError] = useState('')

  const addField = () => {
    if (!draft.label || !draft.name) return
    setFields(prev => [...prev, draft])
    setDraft(EMPTY_FIELD)
  }

  const removeField = (name) => setFields(prev => prev.filter(f => f.name !== name))

  const onChange = (name, val) => setValues(v => ({ ...v, [name]: val }))

  const onSubmit = (e) => {
    e.preventDefault()
    setSubmitted(values)
  }

  const schema = useMemo(() => ({ fields }), [fields])

  const handleSchemaUpload = async (e) => {
    setSchemaError('')
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      if (!json.fields || !Array.isArray(json.fields)) throw new Error('Invalid schema: missing "fields" array')
      setFields(json.fields)
    } catch (err) {
      setSchemaError(err.message || 'Failed to parse schema')
    }
  }

  return (
    <div className="card">
      <h2>Dynamic Form Builder</h2>
      <p className="small">Add fields (text, number, date, dropdown) and the form will render live. Bonus: import a JSON schema file to render from backend.</p>
      
      <div className="grid">
        <div className="col-6">
          <fieldset>
            <legend>New Field</legend>
            <div className="row">
              <div style={{flex:1}}>
                <label>Label</label>
                <input className="input" placeholder="e.g. First Name" value={draft.label} onChange={e=>setDraft(d=>({...d, label:e.target.value}))} />
              </div>
              <div style={{flex:1}}>
                <label>Name (unique)</label>
                <input className="input" placeholder="firstName" value={draft.name} onChange={e=>setDraft(d=>({...d, name:e.target.value}))} />
              </div>
            </div>
            <div className="row">
              <div>
                <label>Type</label>
                <select className="input" value={draft.type} onChange={e=>setDraft(d=>({...d, type:e.target.value}))}>
                  <option value="text">text</option>
                  <option value="number">number</option>
                  <option value="date">date</option>
                  <option value="dropdown">dropdown</option>
                </select>
              </div>
              <div>
                <label>Required</label>
                <input type="checkbox" checked={draft.required} onChange={e=>setDraft(d=>({...d, required:e.target.checked}))} />
              </div>
              {draft.type === 'dropdown' && (
                <div style={{flex:1}}>
                  <label>Options (comma separated)</label>
                  <input className="input" placeholder="Red, Green, Blue" value={draft.options} onChange={e=>setDraft(d=>({...d, options:e.target.value}))} />
                </div>
              )}
            </div>
            <div className="row" style={{marginTop:12}}>
              <button className="btn" onClick={addField}>➕ Add Field</button>
            </div>
          </fieldset>

          <div style={{marginTop:12}} className="chips">
            {fields.map(f => (
              <span key={f.name} className="chip">{f.label} • {f.type} <button className="btn" style={{marginLeft:8}} onClick={()=>removeField(f.name)}>✕</button></span>
            ))}
          </div>

          <hr/>
          <div className="row">
            <div>
              <label>Import JSON Schema</label>
              <input type="file" accept="application/json" onChange={handleSchemaUpload}/>
              {schemaError && <div className="small" style={{color:'#ff9b9b'}}>Schema error: {schemaError}</div>}
            </div>
            <a href={'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(schema, null, 2))} download="form-schema.json" className="btn">⬇️ Download Current Schema</a>
          </div>
        </div>

        <div className="col-6">
          <form onSubmit={onSubmit}>
            <h3>Rendered Form</h3>
            <div className="row">
              {fields.map(f => (
                <div key={f.name} style={{flexBasis:'48%'}}>
                  <label htmlFor={f.name}>{f.label}{f.required ? ' *' : ''}</label>
                  {renderField(f, values[f.name], onChange)}
                </div>
              ))}
            </div>
            <div style={{marginTop:12}}>
              <button className="btn" type="submit">Submit</button>
            </div>
          </form>
          {submitted && (
            <div style={{marginTop:12}}>
              <h4>Submitted Values</h4>
              <pre className="card" style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(submitted, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
