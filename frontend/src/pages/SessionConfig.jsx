import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Button from '@/components/ui/Button'
import { useSession } from '@/hooks/useSession'
import { SESSION_MODES, SUPPORT_TOPICS, CUSTOMER_PERSONAS, DIFFICULTY_LEVELS } from '@/utils/constants'
import { cn } from '@/utils/helpers'
import { sessionService } from '@/services/sessionService'

const MODES = [
  { key: 'simulator', label: 'Simulator', desc: 'AI plays the customer' },
  { key: 'manual',    label: 'Manual',    desc: 'You enter customer messages' },
  { key: 'replay',    label: 'Replay',    desc: 'Step through a past session' },
]

export default function SessionConfig() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { createSession, loading } = useSession()

  const [mode, setMode] = useState(searchParams.get('mode') || 'simulator')
  const [agentName, setAgentName] = useState('Agent')
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0])
  const [customerPersona, setCustomerPersona] = useState(CUSTOMER_PERSONAS[0].value)
  const [difficulty, setDifficulty] = useState(DIFFICULTY_LEVELS[1])
  const [transcriptData, setTranscriptData] = useState(null)
  const [transcriptFileName, setTranscriptFileName] = useState(null)
  const [transcriptError, setTranscriptError] = useState(null)
  const [parsingFile, setParsingFile] = useState(false)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setTranscriptData(null)
    setTranscriptError(null)
    setTranscriptFileName(file.name)

    const ext = file.name.split('.').pop().toLowerCase()
    const supported = ['json', 'csv', 'txt', 'pdf', 'docx']
    if (!supported.includes(ext)) {
      setTranscriptError(`Unsupported file type ".${ext}". Please upload a .json, .csv, .txt, .pdf, or .docx file.`)
      return
    }

    setParsingFile(true)
    try {
      const messages = await sessionService.parseTranscript(file)
      if (!Array.isArray(messages) || messages.length === 0) {
        setTranscriptError('No valid messages were found in the transcript. Make sure each line is prefixed with "Customer:" or "Agent:".')
        return
      }
      setTranscriptData(messages)
    } catch (err) {
      let detail = err?.response?.data?.detail || 'Failed to parse the transcript file. Please check the format.'
      if (Array.isArray(detail)) {
        detail = detail[0]?.msg || 'Validation Error'
      } else if (typeof detail !== 'string') {
        detail = JSON.stringify(detail)
      }
      setTranscriptError(detail)
    } finally {
      setParsingFile(false)
    }
  }

  const handleStart = async () => {
    const session = await createSession({
      mode,
      agent_name: agentName.trim(),
      customer_persona: mode === 'simulator' ? customerPersona : undefined,
      difficulty: mode === 'simulator' ? difficulty : undefined,
      topic: mode === 'simulator' ? topic : 'Unknown',
      title: mode === 'replay' ? `Replay Session - ${transcriptFileName}` : mode === 'manual' ? 'Manual Session' : `Simulator Session - ${topic}`,
    })
    if (session) {
      if (mode === 'replay' && transcriptData) {
        await sessionService.uploadReplayTranscript(session.id, transcriptData)
      }
      navigate(`/console/${session.id}`)
    }
  }

  const canStart = agentName.trim().length > 0 && 
    (mode !== 'simulator' || topic.trim().length > 0) && !parsingFile &&
    (mode !== 'replay' || (transcriptData !== null && !transcriptError))

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12" style={{ background: '#0E0F13' }}>
      <div className="w-full max-w-2xl animate-fade-in">

        {/* Headline */}
        <div className="mb-8 text-center sm:text-left">
          <h1 className="text-2xl font-bold text-ink-primary mb-1.5">Start a session</h1>
          <p className="text-sm text-ink-secondary">
            Set the parameters and the AI coach will be ready the moment the first message arrives.
          </p>
        </div>

        <div className="space-y-6">
          {/* Mode picker */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-3">
              Session mode
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-[10px] border border-edge" style={{ background: '#0E0F13' }}>
              {MODES.map(({ key, label, desc }) => (
                <button
                  key={key}
                  onClick={() => setMode(key)}
                  className={cn(
                    'py-2.5 px-3 rounded-lg text-sm transition-all text-left',
                    mode === key
                      ? 'text-surface-950 font-semibold'
                      : 'text-ink-secondary hover:text-ink-primary'
                  )}
                  style={mode === key ? { background: '#A855F7' } : {}}
                >
                  <span className="block font-medium leading-tight">{label}</span>
                  <span
                    className={cn('block text-xs mt-0.5 leading-tight', mode === key ? 'text-surface-950/70' : 'text-ink-tertiary')}
                  >
                    {desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form details (Name + Topic) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={mode !== 'simulator' ? "sm:col-span-2" : ""}>
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-2">
                Agent Name
              </label>
              <input
                type="text"
                value={agentName}
                onChange={e => setAgentName(e.target.value)}
                placeholder="e.g. John Doe"
                className="input"
                style={{ background: '#181A21' }}
              />
            </div>

            {mode === 'simulator' && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-2">
                  Support Topic
                </label>
                <select
                  value={topic}
                  onChange={e => setTopic(e.target.value)}
                  className="select w-full"
                  style={{ background: '#181A21' }}
                >
                  {SUPPORT_TOPICS.map(t => (
                    <option key={t} value={t} className="bg-surface-850 text-ink-primary">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Customer Persona Picker & Difficulty — Simulator only */}
          {mode === 'simulator' && (
            <div className="animate-fade-in space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-1">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2 p-1 rounded-[10px] border border-edge" style={{ background: '#0E0F13' }}>
                  {DIFFICULTY_LEVELS.map(level => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={cn(
                        'py-2.5 px-3 rounded-lg text-sm transition-all text-center',
                        difficulty === level
                          ? 'text-surface-950 font-semibold'
                          : 'text-ink-secondary hover:text-ink-primary'
                      )}
                      style={difficulty === level ? { background: '#A855F7' } : {}}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-1">
                Choose Customer Persona
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                {CUSTOMER_PERSONAS.map(p => {
                  const selected = customerPersona === p.value
                  return (
                    <div
                      key={p.value}
                      onClick={() => setCustomerPersona(p.value)}
                      className={cn(
                        'p-3 rounded-[10px] border cursor-pointer transition-all flex gap-3 items-start select-none',
                        selected
                          ? 'border-purple shadow-glow-purple'
                          : 'border-edge hover:border-edge-light'
                      )}
                      style={{ background: '#181A21' }}
                    >
                      <span className="text-2xl mt-0.5">{p.emoji}</span>
                      <div>
                        <p className={cn('text-sm font-semibold leading-tight', selected ? 'text-purple' : 'text-ink-primary')}>
                          {p.label}
                        </p>
                        <p className="text-xs text-ink-secondary mt-1 leading-snug">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
              </div>
            </div>
          )}

          {/* Transcript Upload — Replay only */}
          {mode === 'replay' && (
            <div className="animate-fade-in space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary block mb-1">
                Upload Transcript
              </label>
              <p className="text-xs text-ink-tertiary">Supported formats: .json, .csv, .txt, .pdf, .docx</p>

              <label
                className={cn(
                  'flex flex-col items-center justify-center gap-2 w-full py-6 rounded-[10px] border-2 border-dashed cursor-pointer transition-colors',
                  transcriptError ? 'border-rose-500/60 bg-rose-500/5' :
                  transcriptData ? 'border-emerald-500/60 bg-emerald-500/5' :
                  'border-edge hover:border-purple/50 hover:bg-purple/5'
                )}
              >
                <input
                  type="file"
                  accept=".json,.csv,.txt,.pdf,.docx"
                  onChange={handleFileChange}
                  className="sr-only"
                  disabled={parsingFile}
                />
                {parsingFile ? (
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin text-purple" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    <span className="text-sm text-ink-secondary">Parsing transcript…</span>
                  </div>
                ) : transcriptData ? (
                  <>
                    <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-sm font-medium text-emerald-400">{transcriptData.length} messages loaded</span>
                    <span className="text-xs text-ink-tertiary">{transcriptFileName}</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-ink-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <span className="text-sm text-ink-secondary">Click to upload a transcript file</span>
                    {transcriptFileName && <span className="text-xs text-ink-tertiary">{transcriptFileName}</span>}
                  </>
                )}
              </label>

              {transcriptError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                  <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs text-rose-300 leading-relaxed">{transcriptError}</p>
                </div>
              )}
            </div>
          )}


          {/* CTA */}
          <Button
            onClick={handleStart}
            loading={loading}
            disabled={loading || !canStart}
            size="lg"
            className="w-full"
          >
            Start Session
          </Button>
        </div>
      </div>
    </div>
  )
}
