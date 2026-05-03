import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#6366f1', '#ec4899']

export default function TopCustomers({ data }) {
  return (
    <div className="card">
      <h3>Top 5 customers</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="revenue" nameKey="customer" outerRadius={90} label>
            {data.map((d, i) => <Cell key={d.customer} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: '#171a23', border: '1px solid #2a2f3d', borderRadius: 8 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
