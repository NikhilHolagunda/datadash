function fmt(n, kind = 'num') {
  if (kind === 'money') return '$' + Number(n).toLocaleString(undefined, { maximumFractionDigits: 0 })
  if (kind === 'aov')   return '$' + Number(n).toFixed(2)
  return Number(n).toLocaleString()
}

export default function Kpis({ data }) {
  if (!data) return null
  const items = [
    { label: 'Revenue',      value: fmt(data.revenue || 0, 'money') },
    { label: 'Orders',       value: fmt(data.orders  || 0) },
    { label: 'AOV',          value: fmt(data.aov     || 0, 'aov') },
    { label: 'Customers',    value: fmt(data.customers || 0) }
  ]
  return (
    <div className="kpis">
      {items.map(i => (
        <div key={i.label} className="kpi">
          <span className="muted">{i.label}</span>
          <strong>{i.value}</strong>
        </div>
      ))}
    </div>
  )
}
