import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-surface-850 border border-slate-700 rounded-lg p-2 text-xs">
      <p className="text-slate-400">Message {d.message_index + 1}</p>
      <p className="text-slate-200">Score: <span className="font-semibold">{d.sentiment_score?.toFixed(2)}</span></p>
      <p className="text-slate-300">Emotion: {d.emotion}</p>
    </div>
  )
}

export default function SentimentChart({ data }) {
  if (!data?.length) return (
    <div className="glass-card p-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-4">Sentiment Journey</h3>
      <div className="h-32 flex items-center justify-center text-slate-500 text-sm">No data</div>
    </div>
  )

  const chartData = data.map(d => ({
    ...d,
    name: `#${d.message_index + 1}`,
  }))

  return (
    <div className="glass-card p-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-4">😊 Sentiment Journey</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2433" />
          <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
          <YAxis domain={[-1, 1]} tick={{ fill: '#64748b', fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#475569" strokeDasharray="4 4" />
          <Line
            type="monotone"
            dataKey="sentiment_score"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ fill: '#6366f1', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
