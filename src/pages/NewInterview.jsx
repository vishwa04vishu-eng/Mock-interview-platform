import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { Play, ChevronRight, Info, Brain, Zap, Database, GitBranch } from 'lucide-react'
import { createInterview, updateInterview } from '../utils/storage'
import { generateInitialQuestions, AdaptiveEngine } from '../utils/adaptiveEngine'
import { getAvailableDomains } from '../utils/questionBank'
import toast from 'react-hot-toast'

const rolesByDomain = {
  'Software Engineering':    ['Junior Developer', 'Senior Developer', 'Lead Engineer', 'Staff Engineer', 'Principal Engineer'],
  'Data Science':            ['Data Analyst', 'Data Scientist', 'Senior Data Scientist', 'Lead Data Scientist'],
  'Machine Learning':        ['ML Engineer', 'Senior ML Engineer', 'Applied Scientist', 'Research Engineer', 'ML Lead'],
  'System Design':           ['Backend Engineer', 'Solutions Architect', 'Principal Architect'],
  'Product Management':      ['Associate PM', 'Product Manager', 'Senior PM', 'Group PM', 'Director of Product'],
  'DevOps':                  ['DevOps Engineer', 'Site Reliability Engineer', 'Platform Engineer', 'Infrastructure Lead'],
  'Frontend Development':    ['Junior Frontend Dev', 'Senior Frontend Dev', 'UI Engineer', 'Frontend Lead'],
  'Backend Development':     ['Backend Developer', 'Senior Backend Dev', 'API Engineer', 'Backend Lead'],
  'Cloud Architecture':      ['Cloud Engineer', 'Cloud Architect', 'Solutions Engineer', 'Cloud Lead'],
  'Database Engineering':    ['Database Administrator', 'DBA', 'Database Architect', 'DB Engineer'],
  'Data Engineering':        ['Data Engineer', 'Big Data Engineer', 'ETL Developer'],
  'Cybersecurity':           ['Security Analyst', 'Security Engineer', 'Penetration Tester'],
}

const difficulties = [
  { value: 'easy',   label: 'Entry Level',  desc: 'Foundational concepts',       color: 'var(--success)' },
  { value: 'medium', label: 'Mid Level',    desc: 'Practical scenarios & design', color: 'var(--accent-3)' },
  { value: 'hard',   label: 'Senior Level', desc: 'Complex systems & leadership', color: 'var(--danger)' },
]

const questionCounts = [3, 5, 7, 10]

const ML_FEATURES = [
  { icon: Brain,     label: 'Skill Evaluation',      desc: 'Expert level answer scoring' },
  { icon: Zap,       label: 'Adaptive Questions',    desc: 'Difficulty adjusts to your performance' },
  { icon: Database,  label: 'Relevance Scoring',     desc: 'Answer relevance scoring' },
  { icon: GitBranch, label: 'Intelligent Selection', desc: 'Smart question selection strategy' },
]

export default function NewInterview() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useUser()

  const [domain, setDomain] = useState(searchParams.get('domain') || '')
  const [role, setRole] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [questionCount, setQuestionCount] = useState(5)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)

  const availableDomains = getAvailableDomains()

  useEffect(() => { setRole('') }, [domain])

  const handleStart = async () => {
    if (!domain || !role || !difficulty) {
      toast.error('Please fill in all fields')
      return
    }
    setLoading(true)

    try {
      // Generate initial questions from local question bank
      const questions = generateInitialQuestions(domain, difficulty, questionCount)

      if (questions.length === 0) {
        toast.error('No questions found for this domain. Try another domain.')
        setLoading(false)
        return
      }

      toast.success(`${questions.length} questions loaded from question bank`)

      const interview = await createInterview({
        userId: user.id,
        role,
        domain,
        difficulty,
        totalQuestions: questions.length,
      })

      // Store questions in interview record
      await updateInterview(interview.id, { questions })

      navigate(`/interview/${interview.id}`)
    } catch (err) {
      toast.error('Failed to generate questions. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const steps = ['Choose Domain', 'Select Role', 'Set Difficulty']

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', marginBottom: 6 }}>
          New Interview Session
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Configure your session. Our engine selects and adjusts questions based on your live performance.
        </p>
      </div>

      {/* feature pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' }}>
        {ML_FEATURES.map(({ icon: Icon, label, desc }) => (
          <div key={label} style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '6px 13px',
            background: 'rgba(124,106,247,0.07)',
            border: '1px solid rgba(124,106,247,0.15)',
            borderRadius: 20,
            cursor: 'help',
          }} title={desc}>
            <Icon size={12} color="var(--accent)" />
            <span style={{ fontSize: '0.73rem', color: 'var(--accent)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, alignItems: 'center' }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.75rem',
              background: i <= step ? 'var(--accent)' : 'var(--bg-card)',
              border: `1px solid ${i <= step ? 'var(--accent)' : 'var(--border)'}`,
              color: i <= step ? 'white' : 'var(--text-muted)',
              transition: 'var(--transition)',
            }}>{i + 1}</div>
            <span style={{ fontSize: '0.8rem', color: i === step ? 'var(--text-primary)' : 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{s}</span>
            {i < steps.length - 1 && <ChevronRight size={13} color="var(--border-light)" />}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Domain */}
        <div className="card">
          <label style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 12, fontSize: '0.88rem' }}>
            1. Job Domain *
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8 }}>
            {availableDomains.map(d => (
              <button key={d} onClick={() => { setDomain(d); setStep(1) }} style={{
                padding: '9px 13px', borderRadius: 8,
                border: `1px solid ${domain === d ? 'var(--accent)' : 'var(--border)'}`,
                background: domain === d ? 'rgba(124,106,247,0.1)' : 'var(--bg-secondary)',
                color: domain === d ? 'var(--accent)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-body)', fontSize: '0.8rem', cursor: 'pointer', textAlign: 'left',
                transition: 'var(--transition)',
              }}>
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Role */}
        <div className="card">
          <label style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 12, fontSize: '0.88rem' }}>
            2. Job Role *
          </label>
          <select className="input-field" value={role} onChange={e => { setRole(e.target.value); setStep(2) }} disabled={!domain}>
            <option value="">{domain ? 'Select your target role...' : 'Select a domain first'}</option>
            {(rolesByDomain[domain] || ['General Developer', 'Technical Lead', 'Associate']).map(r => (<option key={r} value={r}>{r}</option>))}
          </select>
          {!domain && (
            <p style={{ marginTop: 7, fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Info size={11} /> Select a domain above to see available roles
            </p>
          )}
        </div>

        {/* Difficulty */}
        <div className="card">
          <label style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 12, fontSize: '0.88rem' }}>
            3. Difficulty Level *
          </label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {difficulties.map(({ value, label, desc, color }) => (
              <button key={value} onClick={() => setDifficulty(value)} style={{
                flex: 1, minWidth: 130, padding: '12px 14px', borderRadius: 10,
                border: `1px solid ${difficulty === value ? color : 'var(--border)'}`,
                background: difficulty === value ? `${color}12` : 'var(--bg-secondary)',
                cursor: 'pointer', textAlign: 'left', transition: 'var(--transition)',
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.87rem', color: difficulty === value ? color : 'var(--text-primary)', marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Question count */}
        <div className="card">
          <label style={{ display: 'block', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 12, fontSize: '0.88rem' }}>
            4. Number of Questions
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            {questionCounts.map(n => (
              <button key={n} onClick={() => setQuestionCount(n)} style={{
                width: 52, height: 42, borderRadius: 8,
                border: `1px solid ${questionCount === n ? 'var(--accent)' : 'var(--border)'}`,
                background: questionCount === n ? 'rgba(124,106,247,0.1)' : 'var(--bg-secondary)',
                color: questionCount === n ? 'var(--accent)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem',
                cursor: 'pointer', transition: 'var(--transition)',
              }}>{n}</button>
            ))}
          </div>
          <p style={{ marginTop: 7, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Estimated time: ~{questionCount * 3} minutes · Adaptive difficulty enabled
          </p>
        </div>



        {/* Summary */}
        {domain && role && (
          <div style={{ padding: 16, borderRadius: 10, background: 'rgba(124,106,247,0.06)', border: '1px solid rgba(124,106,247,0.2)' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', marginBottom: 9, color: 'var(--accent)' }}>Session Summary</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 7 }}>
              {[['Domain', domain], ['Role', role], ['Difficulty', difficulties.find(d => d.value === difficulty)?.label], ['Questions', questionCount], ['Evaluation', 'Semantic Similarity'], ['Adaptation', 'Intelligent Selection']].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: 'var(--font-display)', fontSize: '0.78rem', textAlign: 'right', maxWidth: 200 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          className="btn-primary"
          onClick={handleStart}
          disabled={!domain || !role || loading}
          style={{ padding: '13px 32px', fontSize: '0.95rem', opacity: (!domain || !role || loading) ? 0.5 : 1, cursor: (!domain || !role || loading) ? 'not-allowed' : 'pointer' }}
        >
          {loading ? <><div className="spinner" /> Loading Questions...</> : <><Play size={17} /> Start Interview Session</>}
        </button>
      </div>
    </div>
  )
}
