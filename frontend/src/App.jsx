import { useEffect, useMemo, useState } from 'react'
import { api } from './api/client.js'
import Filters from './components/Filters.jsx'
import Kpis from './components/Kpis.jsx'
import RevenueLine from './components/RevenueLine.jsx'
import CategoryBar from './components/CategoryBar.jsx'
import TopCustomers from './components/TopCustomers.jsx'

function defaults() {
  const to = new Date()
  const from = new Date(); from.setDate(to.getDate() - 90)
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), category: '' }
}

export default function App() {
  const [filters, setFilters] = useState(defaults())
  const [categories, setCategories] = useState([])
  const [kpis, setKpis] = useState(null)
  const [daily, setDaily] = useState([])
  const [byCat, setByCat] = useState([])
  const [top, setTop] = useState([])
  const [err, setErr] = useState('')

  const params = useMemo(() => ({
    from: filters.from, to: filters.to,
    category: filters.category || undefined
  }), [filters])

  useEffect(() => { api.categories().then(setCategories).catch(() => {}) }, [])

  useEffect(() => {
    setErr('')
    Promise.all([
      api.kpis(params),
      api.daily(params),
      api.byCategory(params),
      api.topCustomers(params)
    ]).then(([k, d, c, t]) => { setKpis(k); setDaily(d); setByCat(c); setTop(t) })
      .catch(e => setErr(e.message))
  }, [params])

  return (
    <>
      <header className="topbar">
        <h1>Data<span>Dash</span></h1>
        <p className="muted">
          Sales analytics · React + Flask + PostgreSQL
          <span style={{ marginLeft: 12, padding: '2px 8px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: 3, fontSize: 11, fontWeight: 600 }}>DEMO DATA</span>
        </p>
      </header>

      <main>
        <Filters filters={filters} setFilters={setFilters} categories={categories} />
        {err && <p className="err">Could not reach API: {err}</p>}
        <Kpis data={kpis} />
        <div className="grid">
          <RevenueLine data={daily} />
          <CategoryBar
            data={byCat}
            active={filters.category}
            onSelect={(c) => setFilters(f => ({ ...f, category: f.category === c ? '' : c }))}
          />
          <TopCustomers data={top} />
        </div>
      </main>
    </>
  )
}
