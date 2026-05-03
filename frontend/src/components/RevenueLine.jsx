import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function RevenueLine({ data }) {
  return (
    <div className="card">
      <h3>Daily revenue</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3d" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#98a0b0" />
          <YAxis tick={{ fontSize: 11 }} stroke="#98a0b0" />
          <Tooltip contentStyle={{ background: '#171a23', border: '1px solid #2a2f3d', borderRadius: 8 }} />
          <Line type="monotone" dataKey="revenue" stroke="#ef4444" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
