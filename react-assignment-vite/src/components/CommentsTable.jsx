import React, { useEffect, useMemo, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  createColumnHelper,
} from '@tanstack/react-table'

const columnHelper = createColumnHelper()

export default function CommentsTable() {
  const [data, setData] = useState([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState([])

  useEffect(() => {
    async function load() {
      const res = await fetch('https://jsonplaceholder.typicode.com/comments')
      const json = await res.json()
      setData(json)
    }
    load()
  }, [])

  const columns = useMemo(() => [
    columnHelper.accessor('id', { header: 'ID' }),
    columnHelper.accessor('postId', { header: 'Post' }),
    columnHelper.accessor('name', { header: 'Name' }),
    columnHelper.accessor('email', { header: 'Email' }),
    columnHelper.accessor('body', { header: 'Comment', cell: info => <span title={info.getValue()}>{String(info.getValue()).slice(0, 60)}…</span> }),
  ], [])

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter, sorting },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="card">
      <h2>Data Grid — JSONPlaceholder Comments</h2>
      <p className="small">Implements search, sorting, and pagination on 500+ (actually 500) comments from JSONPlaceholder.</p>

      <div className="row" style={{marginBottom:12}}>
        <input className="input" placeholder="Search all columns…" value={globalFilter ?? ''} onChange={e=>setGlobalFilter(e.target.value)} style={{minWidth:280}} />
        <div className="chips">
          <span className="chip">Rows: {data.length}</span>
          <span className="chip">Page: {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}</span>
        </div>
      </div>

      <table className="table">
        <thead>
          {table.getHeaderGroups().map(hg => (
            <tr key={hg.id}>
              {hg.headers.map(h => (
                <th key={h.id} onClick={h.column.getToggleSortingHandler()}>
                  {flexRender(h.column.columnDef.header, h.getContext())}
                  {{ asc: ' ▲', desc: ' ▼' }[h.column.getIsSorted()] ?? null}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map(row => (
            <tr key={row.id}>
              {row.getVisibleCells().map(cell => (
                <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="row" style={{marginTop:12, alignItems:'center'}}>
        <button className="btn" onClick={()=>table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>&laquo; First</button>
        <button className="btn" onClick={()=>table.previousPage()} disabled={!table.getCanPreviousPage()}>Prev</button>
        <span className="chip">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}</span>
        <button className="btn" onClick={()=>table.nextPage()} disabled={!table.getCanNextPage()}>Next</button>
        <button className="btn" onClick={()=>table.setPageIndex(table.getPageCount()-1)} disabled={!table.getCanNextPage()}>Last &raquo;</button>
        <select className="input" value={table.getState().pagination.pageSize} onChange={e=>table.setPageSize(Number(e.target.value))}>
          {[10, 20, 30, 50, 100].map(s => <option key={s} value={s}>{s} / page</option>)}
        </select>
      </div>
    </div>
  )
}
