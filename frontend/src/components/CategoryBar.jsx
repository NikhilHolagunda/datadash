import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#6366f1', '#ec4899', '#06b6d4']

export default function CategoryBar({ data, onSelect, active }) {
  return (
    <div className="card">
      <h3>Revenue by category <span className="muted">(click a bar to filter)</span></h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3d" />
          <XAxis dataKey="category" tick={{ fontSize: 11 }} stroke="#98a0b0" />
          <YAxis tick={{ fontSize: 11 }} stroke="#98a0b0" />
          <Tooltip contentStyle={{ background: '#171a23', border: '1px solid #2a2f3d', borderRadius: 8 }} />
          <Bar dataKey="revenue" onClick={(d) => onSelect(d.category)} cursor="pointer">
            {data.map((d, i) => (
              <Cell key={d.category} fill={COLORS[i % COLORS.length]}
                    opacity={!active || active === d.category ? 1 : 0.35} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
