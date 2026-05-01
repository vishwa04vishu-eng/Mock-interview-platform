import { useUser } from '@clerk/clerk-react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PlusCircle, TrendingUp, Target, Award, Clock, ChevronRight, BarChart3, Zap } from 'lucide-react'
import { getUserStats } from '../utils/storage'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

const domains = [
  { name: 'Software Engineering', emoji: '⚙️' },
  { name: 'Data Science', emoji: '📊' },
  { name: 'Machine Learning', emoji: '🤖' },
  { name: 'System Design', emoji: '🏗️' },
  { name: 'Product Management', emoji: '📱' },
  { name: 'DevOps', emoji: '🔧' },
]

export default function Dashboard() {
  const { user } = useUser()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (user) {
      getUserStats(user.id).then(s => setStats(s))
    }
  }, [user])

  const gradeColor = (score) => {
    if (score >= 9) return 'var(--success)'
    if (score >= 7) return 'var(--accent-2)'
    if (score >= 5) return 'var(--accent-3)'
    return 'var(--danger)'
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem', marginBottom: 6 }}>
          Welcome back, {user?.firstName || 'Candidate'} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Ready to sharpen your interview skills?</p>
      </div>

      {/* Quick action */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(124,106,247,0.15) 0%, rgba(79,200,255,0.1) 100%)',
        border: '1px solid rgba(124,106,247,0.25)',
        borderRadius: 'var(--radius-lg)',
        padding: 32,
        marginBottom: 32,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 20,
      }}>
        <div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.4rem', marginBottom: 8 }}>
            Start a New Interview Session
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 400 }}>
            Our engine adapts questions to your performance level with real-time evaluation and detailed feedback.
          </p>
        </div>
        <Link to="/interview/new" className="btn-primary" style={{ fontSize: '0.95rem', padding: '13px 28px' }}>
          <PlusCircle size={18} /> New Interview
        </Link>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Total Interviews', value: stats.totalInterviews, icon: BarChart3, color: 'var(--accent)' },
            { label: 'Average Score', value: stats.avgScore > 0 ? `${stats.avgScore.toFixed(1)}/10` : 'N/A', icon: TrendingUp, color: gradeColor(stats.avgScore) },
            { label: 'Best Score', value: stats.bestScore > 0 ? `${stats.bestScore.toFixed(1)}/10` : 'N/A', icon: Award, color: 'var(--accent-3)' },
            { label: 'Top Domain', value: stats.topDomain || 'None yet', icon: Target, color: 'var(--accent-2)', small: true },
          ].map(({ label, value, icon: Icon, color, small }) => (
            <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                background: `${color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `1px solid ${color}28`,
              }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.73rem', marginBottom: 2, fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: small ? '0.9rem' : '1.3rem', color }}>{value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
        {/* Score trend chart */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 20 }}>
            Score Trend
          </h3>
          {stats?.recentScores?.length > 1 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={stats.recentScores}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c6af7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c6af7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#9090b0', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: '#9090b0', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: '0.82rem' }}
                />
                <Area type="monotone" dataKey="score" stroke="#7c6af7" strokeWidth={2} fill="url(#scoreGrad)" dot={{ fill: '#7c6af7', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <TrendingUp size={32} color="var(--border-light)" />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Complete 2+ interviews to see your trend</p>
            </div>
          )}
        </div>

        {/* Recent interviews */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>Recent Sessions</h3>
            <Link to="/history" style={{ fontSize: '0.78rem', color: 'var(--accent)', textDecoration: 'none' }}>View all →</Link>
          </div>
          {stats?.completed?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {stats.completed.slice(0, 4).map(interview => (
                <Link key={interview.id} to={`/results/${interview.id}`} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--bg-secondary)',
                  borderRadius: 8,
                  textDecoration: 'none',
                  border: '1px solid var(--border)',
                  transition: 'var(--transition)',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-light)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginBottom: 2 }}>
                      {interview.role}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{interview.domain}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', color: gradeColor(interview.overallScore) }}>
                      {interview.overallScore?.toFixed(1)}/10
                    </span>
                    <ChevronRight size={14} color="var(--text-muted)" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ height: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Clock size={32} color="var(--border-light)" />
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No interviews yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Domain Quick Start */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 20 }}>
          Quick Start by Domain
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
          {domains.map(({ name, emoji }) => (
            <Link key={name} to={`/interview/new?domain=${encodeURIComponent(name)}`} style={{
              padding: '12px 16px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 10,
              transition: 'var(--transition)',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontFamily: 'var(--font-body)',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text-primary)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
            >
              <span style={{ fontSize: '1.2rem' }}>{emoji}</span>
              <span>{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
