export default function Filters({ filters, setFilters, categories }) {
  function update(k, v) { setFilters(prev => ({ ...prev, [k]: v })) }
  return (
    <section className="filters">
      <label>From <input type="date" value={filters.from} onChange={e => update('from', e.target.value)} /></label>
      <label>To <input type="date" value={filters.to} onChange={e => update('to', e.target.value)} /></label>
      <label>Category
        <select value={filters.category} onChange={e => update('category', e.target.value)}>
          <option value="">All</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      {filters.category && (
        <button className="btn ghost" onClick={() => update('category', '')}>Clear category</button>
      )}
    </section>
  )
}
