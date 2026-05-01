import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getInterview } from '../utils/storage'
import { Brain, TrendingUp, Target, CheckCircle, XCircle, AlertTriangle, ArrowRight, BarChart3, Download, RotateCcw, Award } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'

const GRADE_CONFIGS = {
  'A+': { color: '#4af0a0', bg: 'rgba(74,240,160,0.1)', label: 'Outstanding' },
  'A': { color: '#4af0a0', bg: 'rgba(74,240,160,0.1)', label: 'Excellent' },
  'A-': { color: '#4af0a0', bg: 'rgba(74,240,160,0.08)', label: 'Very Good' },
  'B+': { color: '#4fc8ff', bg: 'rgba(79,200,255,0.1)', label: 'Good' },
  'B': { color: '#4fc8ff', bg: 'rgba(79,200,255,0.08)', label: 'Above Average' },
  'B-': { color: '#f7c96a', bg: 'rgba(247,201,106,0.1)', label: 'Average' },
  'C+': { color: '#f7c96a', bg: 'rgba(247,201,106,0.08)', label: 'Below Average' },
  'C': { color: '#ff5a7a', bg: 'rgba(255,90,122,0.1)', label: 'Needs Work' },
}

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [interview, setInterview] = useState(null)

  useEffect(() => {
    const load = async () => {
      const data = await getInterview(id)
      if (!data) { navigate('/dashboard'); return }
      setInterview(data)
    }
    load()
  }, [id])

  if (!interview) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div className="spinner" />
    </div>
  )

  const feedback = interview.feedback
  const gradeConfig = GRADE_CONFIGS[feedback?.overall_grade] || { color: 'var(--accent)', bg: 'rgba(124,106,247,0.1)', label: 'Completed' }

  const radarData = feedback?.category_scores ? [
    { subject: 'Technical', value: feedback.category_scores.technical_knowledge || 0, fullMark: 10 },
    { subject: 'Communication', value: feedback.category_scores.communication || 0, fullMark: 10 },
    { subject: 'Problem Solving', value: feedback.category_scores.problem_solving || 0, fullMark: 10 },
    { subject: 'Behavioral', value: feedback.category_scores.behavioral || 0, fullMark: 10 },
    { subject: 'Domain', value: feedback.category_scores.domain_expertise || 0, fullMark: 10 },
  ] : []

  const barData = interview.answers?.map((a, i) => ({
    name: `Q${i + 1}`,
    score: a.score || 0,
    type: a.type,
  })) || []

  const hireColors = {
    'Strong Yes': 'var(--success)',
    'Yes': 'var(--accent-4)',
    'Maybe': 'var(--accent-3)',
    'No': 'var(--danger)',
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span className="badge badge-success">Interview Complete</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {new Date(interview.completedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', marginBottom: 4 }}>
          Interview Results
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {interview.role} · {interview.domain} · {interview.difficulty}
        </p>
      </div>

      {/* Hero score */}
      <div style={{
        background: gradeConfig.bg,
        border: `1px solid ${gradeConfig.color}30`,
        borderRadius: 'var(--radius-lg)',
        padding: '32px 40px',
        marginBottom: 28,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{
            width: 88, height: 88, borderRadius: '50%',
            background: `${gradeConfig.color}18`,
            border: `3px solid ${gradeConfig.color}50`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', color: gradeConfig.color, lineHeight: 1 }}>
              {feedback?.overall_grade || (interview.overallScore >= 9 ? 'A' : interview.overallScore >= 7 ? 'B+' : interview.overallScore >= 5 ? 'C+' : 'C')}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', marginBottom: 2 }}>
              {interview.overallScore?.toFixed(1)} / 10
            </div>
            <div style={{ color: gradeConfig.color, fontSize: '0.9rem', fontWeight: 600, fontFamily: 'var(--font-display)', marginBottom: 4 }}>
              {feedback?.performance_level || gradeConfig.label}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', maxWidth: 400 }}>
              {feedback?.executive_summary}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
          {feedback?.hire_recommendation && (
            <div style={{
              padding: '8px 20px',
              borderRadius: 24,
              background: `${hireColors[feedback.hire_recommendation] || 'var(--accent)'}18`,
              border: `1px solid ${hireColors[feedback.hire_recommendation] || 'var(--accent)'}30`,
              color: hireColors[feedback.hire_recommendation] || 'var(--accent)',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}>
              Hire: {feedback.hire_recommendation}
            </div>
          )}
          {feedback?.estimated_readiness && (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
              Readiness: <strong style={{ color: 'var(--text-primary)' }}>{feedback.estimated_readiness}</strong>
            </div>
          )}
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Radar chart */}
        {radarData.length > 0 && (
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 20 }}>
              Skill Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Radar name="Score" dataKey="value" stroke="#7c6af7" fill="#7c6af7" fillOpacity={0.2} dot={{ fill: '#7c6af7', r: 4 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Per question scores */}
        {barData.length > 0 && (
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 20 }}>
              Question-by-Question Scores
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={32}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.82rem' }}
                  cursor={{ fill: 'rgba(124,106,247,0.05)' }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}
                  fill="#7c6af7"
                  label={{ position: 'top', fill: '#9090b0', fontSize: 10 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Strengths & improvements */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {feedback?.top_strengths && (
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={16} color="var(--success)" /> Your Strengths
            </h3>
            {feedback.top_strengths.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(74,240,160,0.15)', border: '1px solid rgba(74,240,160,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--success)' }}>{i + 1}</span>
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s}</span>
              </div>
            ))}
          </div>
        )}

        {feedback?.improvement_areas && (
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={16} color="var(--accent-3)" /> Areas to Improve
            </h3>
            {feedback.improvement_areas.map((area, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,90,122,0.12)', border: '1px solid rgba(255,90,122,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--danger)' }}>{i + 1}</span>
                </div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{area}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action plan */}
      {feedback?.action_plan && feedback.action_plan.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Target size={16} color="var(--accent-2)" /> Your Improvement Action Plan
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {feedback.action_plan.map((item, i) => (
              <div key={i} style={{
                padding: '14px 16px',
                borderRadius: 8,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                display: 'flex', gap: 14, alignItems: 'flex-start',
              }}>
                <span className={`badge ${item.priority === 'high' ? 'badge-danger' : 'badge-warning'}`} style={{ flexShrink: 0 }}>
                  {item.priority}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.87rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginBottom: 2 }}>
                    {item.action}
                  </div>
                  {item.resource && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Resource: {item.resource}</div>}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>{item.timeline}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Q&A Review */}
      {interview.answers && interview.answers.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 20 }}>
            Question Review
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {interview.answers.map((qa, i) => (
              <details key={i} style={{
                background: 'var(--bg-secondary)', borderRadius: 8,
                border: '1px solid var(--border)', overflow: 'hidden',
              }}>
                <summary style={{
                  padding: '14px 16px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  listStyle: 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.75rem' }}>Q{i + 1}</span>
                    <span style={{ fontSize: '0.87rem', color: 'var(--text-primary)' }}>{qa.question?.substring(0, 70)}...</span>
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem',
                    color: qa.score >= 7 ? 'var(--success)' : qa.score >= 5 ? 'var(--accent-3)' : 'var(--danger)',
                    flexShrink: 0,
                  }}>
                    {qa.score}/10
                  </span>
                </summary>
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Your Answer</div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{qa.answer || '(Skipped)'}</p>
                  </div>
                  {qa.evaluation?.model_answer && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>Model Answer</div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{qa.evaluation.model_answer}</p>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}

      {/* Next steps */}
      {feedback?.next_steps && (
        <div style={{ marginBottom: 32, padding: 20, background: 'rgba(124,106,247,0.06)', border: '1px solid rgba(124,106,247,0.15)', borderRadius: 10 }}>
          <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent)', marginBottom: 10 }}>
            🎯 Next Steps
          </h4>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {feedback.next_steps.map((step, i) => (
              <span key={i} style={{ padding: '6px 14px', borderRadius: 20, background: 'rgba(124,106,247,0.1)', border: '1px solid rgba(124,106,247,0.2)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {i + 1}. {step}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/interview/new" className="btn-primary">
          <RotateCcw size={16} /> Practice Again
        </Link>
        <Link to="/dashboard" className="btn-secondary">
          <BarChart3 size={16} /> Dashboard
        </Link>
        <Link to="/history" className="btn-secondary">
          View History
        </Link>
      </div>
    </div>
  )
}
