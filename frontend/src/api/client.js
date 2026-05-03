const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function qs(params) {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') p.set(k, v) })
  const s = p.toString()
  return s ? `?${s}` : ''
}

async function get(path, params = {}) {
  const res = await fetch(`${API}${path}${qs(params)}`)
  if (!res.ok) throw new Error(res.statusText)
  return res.json()
}

export const api = {
  kpis: (p) => get('/api/kpis', p),
  daily: (p) => get('/api/revenue/daily', p),
  byCategory: (p) => get('/api/revenue/by-category', p),
  topCustomers: (p) => get('/api/revenue/top-customers', { ...p, limit: 5 }),
  categories: () => get('/api/categories')
}
