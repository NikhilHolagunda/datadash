// Demo-mode API client — returns realistic sample data so the dashboard works
// as a live deploy without a backend. To use a real Flask backend, set
// VITE_API_URL and this client will hit it instead.

const API = import.meta.env.VITE_API_URL

const CATEGORIES = ['Electronics', 'Apparel', 'Home', 'Books', 'Sports', 'Beauty', 'Toys']

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function generateDaily(from, to) {
  const start = new Date(from)
  const end = new Date(to)
  const days = Math.max(1, Math.round((end - start) / 86400000) + 1)
  const rng = seeded(days + start.getDate())
  const out = []
  const base = 5200
  const trend = 12
  for (let i = 0; i < days; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dow = d.getDay()
    const weekend = (dow === 0 || dow === 6) ? 1.35 : 1
    const noise = 0.75 + rng() * 0.55
    const revenue = Math.round((base + i * trend) * weekend * noise)
    out.push({ date: d.toISOString().slice(0, 10), revenue })
  }
  return out
}

function generateByCategory(days, categoryFilter) {
  const list = categoryFilter ? [categoryFilter] : CATEGORIES
  const rng = seeded(list.length + days)
  const weights = { Electronics: 3.2, Apparel: 2.4, Home: 1.9, Books: 0.9, Sports: 1.5, Beauty: 1.6, Toys: 1.1 }
  return list.map(c => ({
    category: c,
    revenue: Math.round(days * 800 * (weights[c] || 1.5) * (0.85 + rng() * 0.3))
  })).sort((a, b) => b.revenue - a.revenue)
}

function generateTopCustomers(days) {
  const rng = seeded(days * 7)
  const names = ['Priya S.', 'Marcus L.', 'Aisha K.', 'David T.', 'Elena R.', 'Kenji O.', 'Sara M.']
  return names.slice(0, 5).map(n => ({
    customer: n,
    revenue: Math.round(days * 220 * (1.4 + rng() * 1.6))
  })).sort((a, b) => b.revenue - a.revenue)
}

function generateKpis(daily) {
  const revenue = daily.reduce((s, d) => s + d.revenue, 0)
  const orders = Math.round(daily.length * 42)
  const aov = orders > 0 ? revenue / orders : 0
  const customers = Math.max(80, Math.round(orders * 0.68))
  return { revenue, orders, aov, customers }
}

async function fetchReal(path, params) {
  const p = new URLSearchParams()
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') p.set(k, v)
  })
  const qs = p.toString() ? `?${p.toString()}` : ''
  const res = await fetch(`${API}${path}${qs}`)
  if (!res.ok) throw new Error(res.statusText)
  return res.json()
}

export const api = {
  async categories() {
    if (API) return fetchReal('/api/categories')
    return CATEGORIES
  },

  async kpis(p) {
    if (API) return fetchReal('/api/kpis', p)
    const daily = generateDaily(p.from, p.to)
    return generateKpis(daily)
  },

  async daily(p) {
    if (API) return fetchReal('/api/revenue/daily', p)
    return generateDaily(p.from, p.to)
  },

  async byCategory(p) {
    if (API) return fetchReal('/api/revenue/by-category', p)
    const daily = generateDaily(p.from, p.to)
    return generateByCategory(daily.length, p.category)
  },

  async topCustomers(p) {
    if (API) return fetchReal('/api/revenue/top-customers', { ...p, limit: 5 })
    const daily = generateDaily(p.from, p.to)
    return generateTopCustomers(daily.length)
  }
}
