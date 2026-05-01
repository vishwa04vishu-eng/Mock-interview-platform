import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Clock, Mic, MicOff, Send, ChevronRight, Brain, CheckCircle,
  XCircle, SkipForward, Activity, TrendingUp, TrendingDown,
  Minus, Zap, Target, BarChart2
} from 'lucide-react'
import { getInterview, updateInterview } from '../utils/storage'
import { evaluateAnswer, generateFeedbackReport } from '../utils/mlEvaluator'
import { AdaptiveEngine } from '../utils/adaptiveEngine'
import toast from 'react-hot-toast'

const TYPE_COLORS = {
  technical:   { bg: 'rgba(124,106,247,0.12)', text: 'var(--accent)',   border: 'rgba(124,106,247,0.2)' },
  behavioral:  { bg: 'rgba(79,200,255,0.12)',  text: 'var(--accent-2)', border: 'rgba(79,200,255,0.2)' },
  situational: { bg: 'rgba(247,201,106,0.12)', text: 'var(--accent-3)', border: 'rgba(247,201,106,0.2)' },
  coding:      { bg: 'rgba(106,247,184,0.12)', text: 'var(--accent-4)', border: 'rgba(106,247,184,0.2)' },
}

const STATE_LABELS = {
  struggling: { label: 'Building Basics', color: 'var(--danger)',   icon: TrendingDown },
  below_avg:  { label: 'Gaining Ground', color: 'var(--accent-3)',  icon: TrendingUp },
  average:    { label: 'On Track',        color: 'var(--accent-2)',  icon: Minus },
  above_avg:  { label: 'Strong',          color: 'var(--success)',   icon: TrendingUp },
  excellent:  { label: 'Outstanding',     color: 'var(--accent-4)', icon: Zap },
}

export default function InterviewSession() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [interview, setInterview] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [questionNumber, setQuestionNumber] = useState(1)
  const [totalQuestions, setTotalQuestions] = useState(5)
  const [answer, setAnswer] = useState('')
  const [evaluating, setEvaluating] = useState(false)
  const [evaluation, setEvaluation] = useState(null)
  const [timeLeft, setTimeLeft] = useState(120)
  const [timerActive, setTimerActive] = useState(false)
  const [recording, setRecording] = useState(false)
  const [sessionAnswers, setSessionAnswers] = useState([])
  const [phase, setPhase] = useState('answering')
  const [finalizingReport, setFinalizingReport] = useState(false)
  const [adaptiveMeta, setAdaptiveMeta] = useState(null)
  const [sessionStats, setSessionStats] = useState(null)
  const [showSubScores, setShowSubScores] = useState(false)

  const timerRef = useRef(null)
  const recognitionRef = useRef(null)
  const engineRef = useRef(null)
  const sessionAnswersRef = useRef([])

  useEffect(() => {
    sessionAnswersRef.current = sessionAnswers
  }, [sessionAnswers])

  useEffect(() => {
    getInterview(id).then(data => {
      if (!data) { navigate('/dashboard'); return }
      if (data.status === 'completed') { navigate(`/results/${id}`); return }

      setInterview(data)
      setTotalQuestions(data.totalQuestions)

      const engine = new AdaptiveEngine(data.domain, data.difficulty, data.totalQuestions)
      engineRef.current = engine

      const firstQ = data.questions?.[0] || engine.getFirstQuestion()
      if (!firstQ) { toast.error('No questions found for this domain'); navigate('/dashboard'); return }

      if (firstQ._adaptive_meta) setAdaptiveMeta(firstQ._adaptive_meta)
      setCurrentQuestion(firstQ)
      setTimeLeft(firstQ.time_limit_seconds || 120)
      setTimerActive(true)
    })
  }, [id])

  useEffect(() => {
    if (!timerActive || timeLeft <= 0) {
      if (timeLeft === 0 && timerActive && phase === 'answering') {
        toast('⏰ Time\'s up!', { icon: '⏰' })
        setTimerActive(false)
      }
      return
    }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timerRef.current)
  }, [timerActive, timeLeft, phase])

  const handleSubmitAnswer = async (skip = false) => {
    if (!answer.trim() && !skip) { toast.error('Please type your answer first'); return }
    setTimerActive(false)
    setEvaluating(true)

    setTimeout(async () => {
      try {
        const result = await evaluateAnswer({
          question: currentQuestion.question,
          answer: skip ? '' : answer,
          expectedKeywords: currentQuestion.expected_keywords || [],
          modelAnswer: currentQuestion.model_answer || '',
        })
        setEvaluation(result)
        setPhase('evaluated')

        const record = {
          questionId: currentQuestion.id,
          question: currentQuestion.question,
          type: currentQuestion.type,
          category: currentQuestion.category,
          difficulty: currentQuestion.difficulty,
          answer: skip ? '' : answer,
          score: result.score,
          evaluation: result,
          strengths: result.strengths,
          weaknesses: result.weaknesses,
          timeSpent: (currentQuestion.time_limit_seconds || 120) - timeLeft,
        }
        setSessionAnswers(prev => [...prev, record])

        if (engineRef.current) {
          engineRef.current.recordAndAdapt(
            currentQuestion.id, currentQuestion.type, result.score, currentQuestion.difficulty
          )
          setSessionStats(engineRef.current.getStats())
        }
      } catch (err) {
        console.error(err)
        toast.error('Evaluation error')
      } finally {
        setEvaluating(false)
      }
    }, 600) // slight delay for visual feedback
  }

  const handleNext = () => {
    const isLast = questionNumber >= totalQuestions
    if (isLast) {
      doFinalizeInterview()
      return
    }

    const engine = engineRef.current
    let nextQ = null
    const lastAnswer = sessionAnswersRef.current[sessionAnswersRef.current.length - 1]

    if (engine && lastAnswer) {
      nextQ = engine.recordAndAdapt(
        lastAnswer.questionId, lastAnswer.type, lastAnswer.score, lastAnswer.difficulty
      )
    }
    if (!nextQ && engine) nextQ = engine.getFirstQuestion()
    if (!nextQ && interview?.questions?.[questionNumber]) nextQ = interview.questions[questionNumber]

    if (!nextQ) { doFinalizeInterview(); return }

    if (nextQ._adaptive_meta) setAdaptiveMeta(nextQ._adaptive_meta)
    setCurrentQuestion(nextQ)
    setAnswer('')
    setEvaluation(null)
    setPhase('answering')
    setTimeLeft(nextQ.time_limit_seconds || 120)
    setTimerActive(true)
    setQuestionNumber(q => q + 1)
    setShowSubScores(false)
  }

  const doFinalizeInterview = () => {
    setFinalizingReport(true)
    setPhase('completed')

    setTimeout(async () => {
      const allAnswers = sessionAnswersRef.current
      const report = generateFeedbackReport({
        role: interview.role,
        domain: interview.domain,
        difficulty: interview.difficulty,
        questionsAndAnswers: allAnswers,
      })
      const avgScore = allAnswers.length > 0
        ? allAnswers.reduce((s, a) => s + (a.score || 0), 0) / allAnswers.length : 0

      await updateInterview(id, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        answers: allAnswers,
        scores: allAnswers.map(a => a.score),
        feedback: report,
        overallScore: parseFloat(avgScore.toFixed(2)),
      })
      navigate(`/results/${id}`)
    }, 1200)
  }

  const toggleRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice not supported in this browser'); return
    }
    if (recording) { recognitionRef.current?.stop(); setRecording(false); return }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.continuous = true; rec.interimResults = true; rec.lang = 'en-US'
    let final = answer
    rec.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' '
        else interim += e.results[i][0].transcript
      }
      setAnswer(final + interim)
    }
    rec.onerror = () => setRecording(false)
    rec.onend = () => setRecording(false)
    rec.start()
    recognitionRef.current = rec
    setRecording(true)
    toast.success('Listening...')
  }

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`
  const timerColor = timeLeft < 30 ? 'var(--danger)' : timeLeft < 60 ? 'var(--accent-3)' : 'var(--text-primary)'
  const progress = ((questionNumber - 1 + (phase === 'evaluated' ? 1 : 0)) / totalQuestions) * 100
  const qTypeStyle = TYPE_COLORS[currentQuestion?.type] || TYPE_COLORS.technical
  const stateInfo = adaptiveMeta ? STATE_LABELS[adaptiveMeta.session_state] : null

  if (!interview || !currentQuestion) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16, background: 'var(--bg-primary)' }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
      <p style={{ color: 'var(--text-muted)' }}>Loading interview...</p>
    </div>
  )

  if (finalizingReport) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 20, background: 'var(--bg-primary)' }}>
      <div style={{ width: 72, height: 72, background: 'rgba(124,106,247,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'float 2s ease infinite' }}>
        <Activity size={36} color="var(--accent)" />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.4rem', marginBottom: 8 }}>Generating Your Report</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Evaluating semantic similarity and communication quality...</p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['Evaluation', 'Consistency', 'Relevance', 'Feedback Report'].map(s => (
          <span key={s} className="badge badge-accent">{s}</span>
        ))}
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        padding: '14px 40px', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, var(--accent), var(--accent-2))', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Brain size={18} color="white" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem' }}>{interview.role}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>{interview.domain} · {interview.difficulty}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {stateInfo && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <stateInfo.icon size={13} color={stateInfo.color} />
              <span style={{ fontSize: '0.73rem', color: stateInfo.color, fontFamily: 'var(--font-display)', fontWeight: 600 }}>{stateInfo.label}</span>
            </div>
          )}
          {sessionStats && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Avg</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent)' }}>{sessionStats.avg_score}/10</div>
            </div>
          )}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Q</div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem' }}>{questionNumber}/{totalQuestions}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: timerColor }}>
            <Clock size={14} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>{formatTime(timeLeft)}</span>
          </div>
        </div>
      </header>

      <div style={{ height: 3, background: 'var(--bg-card)' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent), var(--accent-2))', transition: 'width 0.5s ease' }} />
      </div>

      {adaptiveMeta && (
        <div style={{ background: 'rgba(124,106,247,0.04)', borderBottom: '1px solid rgba(124,106,247,0.1)', padding: '7px 40px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>🤖 Adaptive</span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>Rolling avg: <strong style={{ color: 'var(--accent)' }}>{adaptiveMeta.rolling_avg}/10</strong></span>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>Next difficulty: <strong style={{ color: 'var(--accent-2)' }}>{adaptiveMeta.difficulty_chosen}</strong></span>
          {adaptiveMeta.weak_category_targeted && (
            <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>Targeting: <strong style={{ color: 'var(--accent-3)' }}>{adaptiveMeta.weak_category_targeted}</strong></span>
          )}
        </div>
      )}

      <div style={{ flex: 1, padding: '32px 40px', maxWidth: 840, margin: '0 auto', width: '100%' }}>
        {/* Question */}
        <div className="card" style={{ marginBottom: 18, animation: 'fadeUp 0.35s ease forwards' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700, fontFamily: 'var(--font-display)', letterSpacing: '0.06em', textTransform: 'uppercase', background: qTypeStyle.bg, color: qTypeStyle.text, border: `1px solid ${qTypeStyle.border}` }}>
              {currentQuestion.type}
            </span>
            <span className="badge badge-info" style={{ fontSize: '0.67rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{currentQuestion.category}</span>
            <span className={`badge ${currentQuestion.difficulty === 'hard' ? 'badge-danger' : currentQuestion.difficulty === 'medium' ? 'badge-warning' : 'badge-success'}`}>{currentQuestion.difficulty}</span>
            <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.73rem' }}>Q{questionNumber}</span>
          </div>
          <p style={{ fontSize: '1.06rem', lineHeight: 1.72, color: 'var(--text-primary)' }}>{currentQuestion.question}</p>
        </div>

        {/* Answering */}
        {phase === 'answering' && (
          <div style={{ animation: 'fadeUp 0.35s 0.1s ease both' }}>
            <div style={{ position: 'relative' }}>
              <textarea
                className="input-field" value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                rows={8} disabled={evaluating} style={{ paddingBottom: 52 }}
              />
              <div style={{ position: 'absolute', bottom: 10, left: 12, right: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{answer.split(/\s+/).filter(Boolean).length} words</span>
                <button onClick={toggleRecording} disabled={evaluating} style={{
                  padding: '5px 11px', borderRadius: 6,
                  border: `1px solid ${recording ? 'var(--danger)' : 'var(--border-light)'}`,
                  background: recording ? 'rgba(255,90,122,0.1)' : 'var(--bg-card)',
                  color: recording ? 'var(--danger)' : 'var(--text-secondary)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4,
                  fontSize: '0.73rem', fontFamily: 'var(--font-display)', fontWeight: 600,
                }}>
                  {recording ? <><div className="recording-dot" /><MicOff size={12} /> Stop</> : <><Mic size={12} /> Voice</>}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 11, gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-secondary" onClick={() => handleSubmitAnswer(true)} disabled={evaluating} style={{ fontSize: '0.78rem', padding: '8px 14px' }}>
                  <SkipForward size={13} /> Skip
                </button>
                <div style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '5px 10px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6 }}>
                  <Zap size={11} color="var(--accent)" />
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Adaptive Scoring</span>
                </div>
              </div>
              <button className="btn-primary" onClick={() => handleSubmitAnswer(false)}
                disabled={!answer.trim() || evaluating}
                style={{ opacity: (!answer.trim() || evaluating) ? 0.5 : 1, cursor: (!answer.trim() || evaluating) ? 'not-allowed' : 'pointer' }}>
                {evaluating ? <><div className="spinner" /> Evaluating...</> : <><Send size={16} /> Submit</>}
              </button>
            </div>


          </div>
        )}

        {/* Evaluated */}
        {phase === 'evaluated' && evaluation && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'fadeUp 0.4s ease forwards' }}>
            <div style={{
              background: 'var(--bg-card)',
              border: `1px solid ${evaluation.score >= 7 ? 'rgba(74,240,160,0.25)' : evaluation.score >= 5 ? 'rgba(247,201,106,0.25)' : 'rgba(255,90,122,0.25)'}`,
              borderRadius: 'var(--radius-lg)', padding: 22,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%', flexShrink: 0,
                  background: evaluation.score >= 7 ? 'rgba(74,240,160,0.1)' : evaluation.score >= 5 ? 'rgba(247,201,106,0.1)' : 'rgba(255,90,122,0.1)',
                  border: `2px solid ${evaluation.score >= 7 ? 'rgba(74,240,160,0.35)' : evaluation.score >= 5 ? 'rgba(247,201,106,0.35)' : 'rgba(255,90,122,0.35)'}`,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.35rem', lineHeight: 1, color: evaluation.score >= 7 ? 'var(--success)' : evaluation.score >= 5 ? 'var(--accent-3)' : 'var(--danger)' }}>{evaluation.score}</span>
                  <span style={{ fontSize: '0.57rem', color: 'var(--text-muted)' }}>/10</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 7, marginBottom: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>Grade: {evaluation.grade}</span>
                    <span className={`badge ${evaluation.sentiment === 'confident' ? 'badge-success' : evaluation.sentiment === 'professional' ? 'badge-accent' : 'badge-warning'}`}>{evaluation.sentiment}</span>
                    <span className="badge badge-info" style={{ fontSize: '0.67rem' }}>Top {100 - evaluation.percentile}%</span>
                  </div>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    {[{ label: 'Technical', val: evaluation.technical_score }, { label: 'Communication', val: evaluation.communication_score }, { label: 'Relevance', val: evaluation.relevance_score }].map(({ label, val }) => (
                      <div key={label}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent)' }}>{val}</span>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: 2 }}>/{label}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>


            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11 }}>
              <div style={{ background: 'rgba(74,240,160,0.05)', border: '1px solid rgba(74,240,160,0.15)', borderRadius: 10, padding: 13 }}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.78rem', color: 'var(--success)', marginBottom: 9, display: 'flex', alignItems: 'center', gap: 5 }}><CheckCircle size={12} /> Strengths</h4>
                {evaluation.strengths.map((s, i) => <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, paddingLeft: 8, borderLeft: '2px solid rgba(74,240,160,0.3)', lineHeight: 1.5 }}>{s}</div>)}
              </div>
              <div style={{ background: 'rgba(255,90,122,0.05)', border: '1px solid rgba(255,90,122,0.15)', borderRadius: 10, padding: 13 }}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.78rem', color: 'var(--danger)', marginBottom: 9, display: 'flex', alignItems: 'center', gap: 5 }}><XCircle size={12} /> Improve</h4>
                {evaluation.weaknesses.map((w, i) => <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, paddingLeft: 8, borderLeft: '2px solid rgba(255,90,122,0.3)', lineHeight: 1.5 }}>{w}</div>)}
              </div>
            </div>

            <div style={{ background: 'rgba(124,106,247,0.05)', border: '1px solid rgba(124,106,247,0.15)', borderRadius: 10, padding: 13 }}>
              <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.78rem', color: 'var(--accent)', marginBottom: 7, display: 'flex', alignItems: 'center', gap: 5 }}><Target size={12} /> Model Answer</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>{evaluation.model_answer}</p>
            </div>

            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Keywords:</span>
              {evaluation.used_keywords?.map(k => <span key={k} className="badge badge-success">{k}</span>)}
              {evaluation.missing_keywords?.map(k => <span key={k} className="badge badge-danger">{k}</span>)}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-primary" onClick={handleNext}>
                {questionNumber >= totalQuestions ? 'Finish & Generate Report' : 'Next Adaptive Question'}
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
