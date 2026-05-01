import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { Link } from 'react-router-dom'
import { getUserInterviews, deleteInterview } from '../utils/storage'
import { Clock, Trash2, ChevronRight, Filter, Search, Brain } from 'lucide-react'
import toast from 'react-hot-toast'

export default function History() {
  const { user } = useUser()
  const [interviews, setInterviews] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (user) loadInterviews()
  }, [user])

  const loadInterviews = async () => {
    const data = await getUserInterviews(user.id)
    setInterviews(data)
  }

  const handleDelete = (id, e) => {
    e.preventDefault(); e.stopPropagation()
    deleteInterview(id)  // fire-and-forget OK
    loadInterviews()
    toast.success('Interview deleted')
  }

  const filtered = interviews.filter(i => {
    const matchSearch = !search || i.role.toLowerCase().includes(search.toLowerCase()) || i.domain.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || i.status === filter
    return matchSearch && matchFilter
  })

  const scoreColor = (s) => {
    if (s >= 8) return 'var(--success)'
    if (s >= 6) return 'var(--accent-2)'
    if (s >= 4) return 'var(--accent-3)'
    return 'var(--danger)'
  }

  const difficultyColors = { easy: 'badge-success', medium: 'badge-warning', hard: 'badge-danger' }

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.8rem', marginBottom: 6 }}>Interview History</h1>
        <p style={{ color: 'var(--text-secondary)' }}>{interviews.length} total sessions</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-field"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by role or domain..."
            style={{ paddingLeft: 36 }}
          />
        </div>
        <select className="input-field" value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 'auto', minWidth: 140 }}>
          <option value="all">All Sessions</option>
          <option value="completed">Completed</option>
          <option value="in_progress">In Progress</option>
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <Brain size={48} color="var(--border-light)" style={{ marginBottom: 16 }} />
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8 }}>
            {interviews.length === 0 ? 'No Interviews Yet' : 'No Results Found'}
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
            {interviews.length === 0 ? 'Start your first mock interview to begin tracking your progress.' : 'Try adjusting your search filters.'}
          </p>
          {interviews.length === 0 && (
            <Link to="/interview/new" className="btn-primary">Start Interview</Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(interview => (
            <Link
              key={interview.id}
              to={interview.status === 'completed' ? `/results/${interview.id}` : `/interview/${interview.id}`}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '18px 20px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                textDecoration: 'none',
                transition: 'var(--transition)',
                flexWrap: 'wrap', gap: 12,
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.background = 'var(--bg-card-hover)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)' }}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                  background: interview.status === 'completed' ? 'rgba(74,240,160,0.1)' : 'rgba(247,201,106,0.1)',
                  border: `1px solid ${interview.status === 'completed' ? 'rgba(74,240,160,0.2)' : 'rgba(247,201,106,0.2)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Brain size={20} color={interview.status === 'completed' ? 'var(--success)' : 'var(--accent-3)'} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, color: 'var(--text-primary)' }}>
                    {interview.role}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{interview.domain}</span>
                    <span className={`badge ${difficultyColors[interview.difficulty]}`}>{interview.difficulty}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Clock size={11} />
                      {new Date(interview.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {interview.status === 'completed' && interview.overallScore != null ? (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: scoreColor(interview.overallScore) }}>
                      {interview.overallScore?.toFixed(1)}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>/ 10</div>
                  </div>
                ) : (
                  <span className="badge badge-warning">In Progress</span>
                )}
                <button
                  className="btn-danger"
                  onClick={(e) => handleDelete(interview.id, e)}
                  style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                >
                  <Trash2 size={13} />
                </button>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
