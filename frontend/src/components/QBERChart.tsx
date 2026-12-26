import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

interface Props {
  data: { name: string; qber: number }[]
  height?: number
}

/** QBER comparison bar chart (values as percentages). */
export default function QBERChart({ data, height = 280 }: Props) {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: -12 }}>
          <CartesianGrid stroke="#1e2d4d" strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} unit="%" />
          <Tooltip
            contentStyle={{ background: '#101a2e', border: '1px solid #1e2d4d', borderRadius: 8 }}
            formatter={(v) => [`${Number(v).toFixed(2)}%`, 'QBER']}
          />
          <Legend />
          <Bar dataKey="qber" name="QBER (%)" radius={[6, 6, 0, 0]}>
            {data.map((d, i) => (
              <rect key={i} fill={d.qber > 11 ? '#ef4444' : '#10b981'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
