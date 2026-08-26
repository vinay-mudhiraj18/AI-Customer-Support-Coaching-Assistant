import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { reportService } from '@/services/reportService'
import Button from '@/components/ui/Button'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts'
import {
  CheckCircle2, AlertTriangle, AlertCircle, TrendingUp, Download, ArrowLeft, Lightbulb, User, BookOpen, Clock
} from 'lucide-react'

// --- MOCK DATA ---
const MOCK_REPORT = {
  sessionId: "sess_a8b9c1d2",
  date: "Oct 24, 2026, 14:30 PM",
  mode: "Live Chat",
  scenario: "Billing Dispute",
  duration: 480, // seconds
  totalTurns: 10,
  
  overallScore: 87,
  
  kpis: {
    resolutionQuality: { score: 89, label: "Excellent" },
    customerSatisfaction: { score: 91, label: "Excellent" },
    communication: { score: 85, label: "Good" },
    knowledgeUsage: { score: 95, label: "Excellent" },
    escalationHandling: { score: 90, label: "Excellent" }
  },
  
  executiveSummary: "The agent de-escalated a high-risk billing dispute effectively. The customer contacted support regarding a double charge and was initially highly frustrated. The agent successfully identified the issue, processed a refund, and set clear expectations. The customer's emotional state improved from frustrated to satisfied by the end of the session, and the issue was fully resolved.",
  
  intent: {
    primary: "Refund Request",
    confidence: 94,
    tags: ["Refund", "Billing Error", "Subscription"]
  },
  
  sentimentJourney: [
    { turn: 1, score: -0.65, emotion: 'frustrated', label: 'Initial frustration' },
    { turn: 2, score: -0.55, emotion: 'frustrated' },
    { turn: 3, score: -0.82, emotion: 'angry', label: 'Peak frustration' },
    { turn: 4, score: -0.70, emotion: 'angry' },
    { turn: 5, score: -0.30, emotion: 'uncertain' },
    { turn: 6, score: -0.10, emotion: 'neutral', label: 'Recovery begins' },
    { turn: 7, score: 0.15,  emotion: 'neutral' },
    { turn: 8, score: 0.30,  emotion: 'calm' },
    { turn: 9, score: 0.45,  emotion: 'satisfied', label: 'Resolution accepted' },
    { turn: 10, score: 0.60, emotion: 'positive', label: 'Final sentiment' },
  ],
  
  escalationRisk: {
    level: "HIGH", // LOW, MEDIUM, HIGH
    peakRisk: 82,
    peakTurn: 3,
    reason: "The customer expressed intense frustration after experiencing a double charge and threatened to cancel their account.",
    recommendation: "Acknowledge the specific frustration ('double charge') immediately and assure them it will be corrected before explaining the 'why'."
  },
  
  resolutionDimensions: [
    { label: "Issue Understanding", score: 95 },
    { label: "Response Accuracy", score: 90 },
    { label: "Resolution Effectiveness", score: 85 },
    { label: "Customer Satisfaction", score: 91 },
    { label: "Next-Step Clarity", score: 88 }
  ],
  resolutionExplanation: "The agent quickly grasped the billing error, accurately identified the duplicate charge, and effectively initiated the refund while clearly explaining when the funds would appear.",
  
  agentPerformance: {
    strengths: [
      "Demonstrated empathy during the critical escalation window.",
      "Maintained a professional tone despite customer anger.",
      "Correctly identified the duplicate charge issue without making the customer repeat themselves.",
      "Provided a clear timeline for the refund processing."
    ],
    improvements: [
      "Acknowledge customer frustration immediately (waited until turn 4).",
      "Make resolution steps more concise.",
      "Avoid passive language like 'it will be processed'."
    ]
  },
  
  communicationAnalysis: {
    tone: "Excellent",
    empathy: "Good",
    clarity: "Excellent",
    professionalism: "Excellent",
    conciseness: "Needs Improvement",
    accuracy: "Excellent",
    weaknessExplanation: "While highly professional, some responses were too lengthy and used passive voice, which can sound bureaucratic."
  },
  
  knowledgeUsed: [
    { title: "Refund Policy - Double Charges", topic: "Billing Errors", relevance: 96 },
    { title: "Stripe Transaction Reversals", topic: "Payment Gateway", relevance: 85 },
    { title: "Subscription Cancellation Flow", topic: "Account Management", relevance: 42 }
  ],
  
  highlights: [
    {
      turn: 3,
      title: "Critical Moment",
      customer: "I was charged TWICE for my subscription this month! If this isn't fixed today I am cancelling and filing a chargeback.",
      analysis: "Customer anger peaked and escalation risk became critical.",
      agent: "I completely understand how alarming it is to see a double charge. I am looking at your account right now and I will get this duplicate charge reversed immediately.",
      evaluation: ["Excellent de-escalation", "Took immediate ownership", "Risk successfully mitigated"]
    }
  ],
  
  coachingRecommendations: [
    {
      title: "Improve Empathy at the Start",
      observation: "The customer's initial frustration about the double charge was met with a procedural question rather than an empathetic acknowledgment.",
      importance: "Acknowledging emotion first lowers the customer's defenses and makes them more receptive to troubleshooting.",
      approach: "Acknowledge the emotional state before asking for details or explaining the solution.",
      example: "'I can see why you'd be frustrated by a double charge. Let me pull up your billing history and get this sorted out right away.'"
    },
    {
      title: "Use Active Language for Resolutions",
      observation: "The agent used passive voice ('the refund will be processed') which sounds less reassuring.",
      importance: "Active voice demonstrates ownership and accountability.",
      approach: "State exactly what YOU are doing to fix the issue.",
      example: "'I have processed the refund for the duplicate charge. You will see it in 3-5 days.'"
    }
  ],
  
  finalAssessment: "The agent successfully resolved a high-stress billing dispute while maintaining a highly professional and empathetic demeanor. The customer's sentiment improved significantly, and the critical escalation risk was managed expertly. The primary opportunity for improvement is to lead with empathy earlier in the interaction and use more active, ownership-driven language when delivering resolutions."
}


// --- COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
)

const SectionHeader = ({ title }) => (
  <h2 className="text-lg font-bold text-slate-800 mb-4">{title}</h2>
)

const ProgressBar = ({ progress, color = "bg-blue-600" }) => (
  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
    <div className={`h-full ${color} rounded-full`} style={{ width: `${progress}%` }} />
  </div>
)

const ScoreIndicator = ({ score }) => {
  let color = "text-green-600 bg-green-50 border-green-200"
  if (score < 80) color = "text-amber-600 bg-amber-50 border-amber-200"
  if (score < 60) color = "text-red-600 bg-red-50 border-red-200"
  
  return (
    <div className={`inline-flex items-center px-2 py-0.5 rounded-md border text-sm font-bold ${color}`}>
      {score}%
    </div>
  )
}

const RatingBadge = ({ rating }) => {
  let color = "text-slate-600 bg-slate-100"
  if (rating === "Excellent") color = "text-emerald-700 bg-emerald-50 border border-emerald-200"
  if (rating === "Good") color = "text-blue-700 bg-blue-50 border border-blue-200"
  if (rating === "Needs Improvement") color = "text-amber-700 bg-amber-50 border border-amber-200"
  
  return (
    <span className={`px-2 py-1 rounded text-xs font-semibold ${color}`}>
      {rating}
    </span>
  )
}


// --- MAIN PAGE ---

export default function ReportPage() {
  const { sessionId } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // For now, always use MOCK_REPORT until backend is fully hooked up
    // In a real scenario, we'd fetch if sessionId !== 'demo'
    setTimeout(() => {
      setReport(MOCK_REPORT)
      setLoading(false)
    }, 500)
  }, [sessionId])

  if (loading) return (
    <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
      <div className="animate-pulse flex space-x-4">
        <div className="rounded-full bg-slate-200 h-10 w-10"></div>
        <div className="flex-1 space-y-6 py-1 w-64">
          <div className="h-2 bg-slate-200 rounded"></div>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-4">
              <div className="h-2 bg-slate-200 rounded col-span-2"></div>
              <div className="h-2 bg-slate-200 rounded col-span-1"></div>
            </div>
            <div className="h-2 bg-slate-200 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  )

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `coaching-report-${sessionId}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      
      {/* 2. Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Post-Interaction Performance Report</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-slate-500 font-medium">
              <span className="flex items-center gap-1.5"><span className="text-slate-400">ID:</span> {report.sessionId}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> {report.date}</span>
              <span className="flex items-center gap-1.5"><span className="text-slate-400">Mode:</span> {report.mode}</span>
              <span className="flex items-center gap-1.5"><span className="text-slate-400">Scenario:</span> {report.scenario}</span>
              <span className="flex items-center gap-1.5"><span className="text-slate-400">Duration:</span> {Math.floor(report.duration/60)}m {report.duration%60}s</span>
              <span className="flex items-center gap-1.5"><span className="text-slate-400">Turns:</span> {report.totalTurns}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/configure" className="text-sm font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Setup
            </Link>
            <Button variant="outline" className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-2" onClick={handleDownload}>
              <Download className="w-4 h-4" /> Download Report
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        
        {/* 3. Overall Performance Summary */}
        <section>
          <div className="flex flex-col md:flex-row gap-6 items-stretch">
            {/* Main Score Card */}
            <Card className="p-6 flex flex-col items-center justify-center shrink-0 w-full md:w-64 bg-slate-900 text-white border-slate-800">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Overall Performance</h3>
              <div className="relative flex items-center justify-center w-32 h-32">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-emerald-400" strokeDasharray={`${report.overallScore}, 100`} strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className="text-4xl font-extrabold tracking-tighter">{report.overallScore}</span>
                  <span className="text-xs text-slate-400 font-medium">/ 100</span>
                </div>
              </div>
            </Card>

            {/* KPI Cards */}
            <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(report.kpis).map(([key, kpi]) => (
                <Card key={key} className="p-4 flex flex-col justify-between">
                  <p className="text-sm font-medium text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                  <div className="mt-4">
                    <div className="flex items-end justify-between mb-2">
                      <span className="text-2xl font-bold text-slate-800 leading-none">{kpi.score}%</span>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{kpi.label}</span>
                    </div>
                    <ProgressBar progress={kpi.score} color="bg-emerald-500" />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            
            {/* 4. Executive Summary */}
            <Card className="p-6">
              <SectionHeader title="AI Interaction Summary" />
              <p className="text-slate-600 leading-relaxed">{report.executiveSummary}</p>
            </Card>

            {/* 6. Customer Sentiment Journey */}
            <Card className="p-6">
              <SectionHeader title="Customer Sentiment Journey" />
              <div className="h-64 mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={report.sentimentJourney} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="turn" tickFormatter={(t) => `Turn ${t}`} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[-1, 1]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-slate-800 text-white p-3 rounded-lg shadow-xl text-sm">
                              <p className="font-bold mb-1">Turn {data.turn}</p>
                              <p className="capitalize text-slate-300">Emotion: <span className="text-white font-medium">{data.emotion}</span></p>
                              <p className="text-slate-300">Score: <span className="text-white font-medium">{data.score}</span></p>
                              {data.label && <p className="mt-2 text-emerald-400 font-semibold">{data.label}</p>}
                            </div>
                          )
                        }
                        return null;
                      }}
                    />
                    <ReferenceLine y={0} stroke="#cbd5e1" strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-6 flex gap-6 bg-slate-50 p-4 rounded-lg border border-slate-100">
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Initial</p>
                  <p className="font-semibold text-slate-800 capitalize">{report.sentimentJourney[0].emotion}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Final</p>
                  <p className="font-semibold text-slate-800 capitalize">{report.sentimentJourney[report.sentimentJourney.length-1].emotion}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Change</p>
                  <p className="font-semibold text-emerald-600 flex items-center gap-1"><TrendingUp className="w-4 h-4" /> Improved</p>
                </div>
              </div>
            </Card>

            {/* 8. Resolution Quality */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <SectionHeader title="Resolution Quality" />
                <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-lg border border-slate-100">
                  <span className="text-3xl font-black text-slate-800">89</span>
                  <span className="text-sm font-semibold text-slate-500 uppercase">/ 100</span>
                </div>
              </div>
              
              <div className="space-y-4 mb-6">
                {report.resolutionDimensions.map((dim, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <p className="w-48 text-sm font-medium text-slate-700">{dim.label}</p>
                    <div className="flex-1">
                      <ProgressBar progress={dim.score} color="bg-emerald-500" />
                    </div>
                    <span className="w-8 text-right text-sm font-bold text-slate-800">{dim.score}</span>
                  </div>
                ))}
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3">
                <Lightbulb className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-sm text-blue-900">{report.resolutionExplanation}</p>
              </div>
            </Card>

            {/* 9. Agent Performance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 border-t-4 border-t-emerald-500">
                <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Strengths
                </h3>
                <ul className="space-y-3">
                  {report.agentPerformance.strengths.map((str, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-6 border-t-4 border-t-amber-500">
                <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" /> Areas for Improvement
                </h3>
                <ul className="space-y-3">
                  {report.agentPerformance.improvements.map((imp, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-600">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* 13. Personalized Coaching Recommendations */}
            <Card className="p-6">
              <SectionHeader title="Personalized Coaching" />
              <div className="space-y-6 mt-4">
                {report.coachingRecommendations.map((rec, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                    <h4 className="font-bold text-slate-800 mb-4 text-lg">{rec.title}</h4>
                    <div className="space-y-3 text-sm">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                        <span className="font-semibold text-slate-600 md:col-span-3">Observation</span>
                        <span className="text-slate-800 md:col-span-9">{rec.observation}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                        <span className="font-semibold text-slate-600 md:col-span-3">Why it matters</span>
                        <span className="text-slate-800 md:col-span-9">{rec.importance}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                        <span className="font-semibold text-emerald-700 md:col-span-3">Suggested approach</span>
                        <span className="text-emerald-900 font-medium md:col-span-9">{rec.approach}</span>
                      </div>
                      {rec.example && (
                        <div className="mt-3 p-3 bg-white border border-slate-200 rounded-lg text-slate-600 italic">
                          "{rec.example}"
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* 12. Conversation Highlights */}
            <Card className="p-6">
              <SectionHeader title="Conversation Highlights" />
              <div className="space-y-4 mt-4">
                {report.highlights.map((h, i) => (
                  <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                      <span className="font-bold text-slate-700">{h.title}</span>
                      <span className="text-xs font-semibold text-slate-500 bg-slate-200 px-2 py-1 rounded">Turn {h.turn}</span>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg rounded-tl-none text-sm text-slate-700 flex-1">
                          "{h.customer}"
                        </div>
                      </div>
                      <div className="pl-11 pr-4 py-1">
                        <p className="text-xs text-amber-600 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Analysis: {h.analysis}
                        </p>
                      </div>
                      <div className="flex gap-3 flex-row-reverse">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg rounded-tr-none text-sm text-emerald-900 flex-1">
                          "{h.agent}"
                        </div>
                      </div>
                      <div className="pl-4 pr-11 py-2 flex flex-wrap gap-2 justify-end">
                        {h.evaluation.map((evalItem, idx) => (
                          <span key={idx} className="text-xs font-semibold text-emerald-700 bg-white border border-emerald-200 px-2 py-1 rounded flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> {evalItem}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* 14. Final Assessment */}
            <Card className="p-6 bg-slate-800 text-white border-slate-700">
              <SectionHeader title={<span className="text-white">Final Assessment</span>} />
              <p className="text-slate-300 leading-relaxed text-sm">{report.finalAssessment}</p>
            </Card>

          </div>
          
          <div className="space-y-8">
            
            {/* 5. Customer Intent */}
            <Card className="p-6">
              <SectionHeader title="Customer Intent" />
              <div className="mb-4">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Primary Intent</p>
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-slate-800">{report.intent.primary}</p>
                  <ScoreIndicator score={report.intent.confidence} />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2">Detected Topics</p>
                <div className="flex flex-wrap gap-2">
                  {report.intent.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded border border-slate-200">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            {/* 7. Escalation Risk */}
            <Card className={`p-6 border-t-4 ${report.escalationRisk.level === 'HIGH' ? 'border-t-red-500' : report.escalationRisk.level === 'MEDIUM' ? 'border-t-amber-500' : 'border-t-emerald-500'}`}>
              <SectionHeader title="Escalation Risk" />
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${report.escalationRisk.level === 'HIGH' ? 'bg-red-100 text-red-700' : report.escalationRisk.level === 'MEDIUM' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {report.escalationRisk.level === 'HIGH' && '🔴'} {report.escalationRisk.level === 'MEDIUM' && '🟡'} {report.escalationRisk.level === 'LOW' && '🟢'} {report.escalationRisk.level}
                </span>
                <div className="text-right">
                  <p className="text-xs text-slate-500 font-medium">Peak Risk</p>
                  <p className="font-bold text-slate-800">{report.escalationRisk.peakRisk}% <span className="text-xs font-normal text-slate-500">at Turn {report.escalationRisk.peakTurn}</span></p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-slate-700 uppercase mb-1">Why?</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{report.escalationRisk.reason}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <p className="text-xs font-bold text-slate-700 uppercase mb-1">Recommended Intervention</p>
                  <p className="text-sm text-slate-800 font-medium leading-relaxed">{report.escalationRisk.recommendation}</p>
                </div>
              </div>
            </Card>

            {/* 10. Communication Analysis */}
            <Card className="p-6">
              <SectionHeader title="Communication Analysis" />
              <div className="space-y-3 mb-6">
                {Object.entries(report.communicationAnalysis).filter(([k]) => k !== 'weaknessExplanation').map(([key, rating]) => (
                  <div key={key} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                    <span className="text-sm font-medium text-slate-600 capitalize">{key}</span>
                    <RatingBadge rating={rating} />
                  </div>
                ))}
              </div>
              <div className="bg-amber-50 border border-amber-100 p-3 rounded text-sm text-amber-900 flex gap-2 items-start">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{report.communicationAnalysis.weaknessExplanation}</span>
              </div>
            </Card>

            {/* 11. Knowledge Base / RAG Usage */}
            <Card className="p-6">
              <SectionHeader title="Knowledge Used" />
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-4">Relevant Knowledge Retrieved</p>
              <div className="space-y-3">
                {report.knowledgeUsed.map((doc, i) => (
                  <div key={i} className="p-3 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-blue-600" /> {doc.title}
                      </p>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-xs text-slate-500">Topic: {doc.topic}</p>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                        {doc.relevance}% Match
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        </div>
      </main>
    </div>
  )
}
