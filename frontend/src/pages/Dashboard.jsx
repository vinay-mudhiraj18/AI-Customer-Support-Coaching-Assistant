import { useEffect, useState } from 'react'
import { reportService } from '@/services/reportService'
import { SkeletonCard } from '@/components/ui/Skeleton'
import ScoreCard from '@/components/reports/ScoreCard'
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { formatPercent } from '@/utils/formatters'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reportService.getAnalytics()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-6">
        <div className="skeleton h-8 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="p-8 text-ink-secondary">Failed to load analytics data.</div>
  }

  const intentChartData = Object.entries(data.intents_distribution).map(([name, count]) => ({
    name, count
  }))

  const radarData = [
    { subject: 'Resolution', A: data.average_resolution_score, fullMark: 100 },
    { subject: 'Communication', A: data.average_communication_score, fullMark: 100 },
    { subject: 'Empathy', A: data.average_empathy_score, fullMark: 100 },
    { subject: 'Professionalism', A: data.average_professionalism_score, fullMark: 100 },
  ]

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-ink-primary mb-2">Performance Analytics Dashboard</h1>
        <p className="text-sm text-ink-secondary">Aggregated metrics across all {data.total_sessions} coaching sessions.</p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ScoreCard 
          label="Avg Overall Score" 
          score={data.average_overall_score} 
          icon="📊" 
          description="Across all sessions"
        />
        <div className="glass-card p-4 text-center flex flex-col justify-center">
          <div className="text-3xl font-bold text-ink-primary">{data.total_sessions}</div>
          <div className="text-xs font-medium text-slate-300">Total Sessions</div>
        </div>
        <div className="glass-card p-4 text-center flex flex-col justify-center">
          <div className="text-3xl font-bold text-ink-primary">{formatPercent(data.escalation_rate / 100)}</div>
          <div className="text-xs font-medium text-slate-300">Escalation Rate</div>
        </div>
        <div className="glass-card p-4 text-center flex flex-col justify-center">
          <div className="text-3xl font-bold text-ink-primary">{Math.floor(data.average_duration_seconds / 60)}m</div>
          <div className="text-xs font-medium text-slate-300">Avg Duration</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-4">Average Competency Scores</p>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#262832" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#8B8D96', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#5a5c66' }} />
              <Radar name="Agent Average" dataKey="A" stroke="#A855F7" fill="#A855F7" fillOpacity={0.4} />
              <Tooltip contentStyle={{ backgroundColor: '#181A21', border: '1px solid #32343f' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Intent Distribution */}
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-4">Common Intents Handled</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={intentChartData} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262832" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#5a5c66' }} axisLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#8B8D96', fontSize: 11 }} axisLine={false} width={100} />
              <Tooltip contentStyle={{ backgroundColor: '#181A21', border: '1px solid #32343f' }} cursor={{ fill: '#262832' }} />
              <Bar dataKey="count" fill="#4dab99" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Score Trend */}
        <div className="card p-5 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-4">Overall Score Trend Over Time</p>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.score_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262832" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#5a5c66', fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#5a5c66', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#181A21', border: '1px solid #32343f' }} />
              <Line type="monotone" dataKey="score" stroke="#C97B4A" strokeWidth={2} dot={{ fill: '#C97B4A', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
