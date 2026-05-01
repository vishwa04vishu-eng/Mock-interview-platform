import { Link } from 'react-router-dom'
import { SignedIn, SignedOut } from '@clerk/clerk-react'
import { Brain, Zap, Target, BarChart3, CheckCircle, ArrowRight, Star, Users, Trophy } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'Adaptive AI Questions',
    desc: 'ML-powered question generation that adapts to your performance in real-time, targeting your weak spots.',
    color: 'var(--accent)',
  },
  {
    icon: Target,
    title: 'Instant Evaluation',
    desc: 'Get scored immediately with NLP-based answer analysis, keyword matching, and sentiment detection.',
    color: 'var(--accent-2)',
  },
  {
    icon: BarChart3,
    title: 'Detailed Analytics',
    desc: 'Track your improvement across domains with visual reports, trend graphs, and benchmark comparisons.',
    color: 'var(--accent-4)',
  },
  {
    icon: Zap,
    title: 'Real-time Feedback',
    desc: 'Receive actionable feedback after every answer — model answers, missing keywords, and improvement tips.',
    color: 'var(--accent-3)',
  },
]

const stats = [
  { value: '50K+', label: 'Interview Questions', icon: Brain },
  { value: '15+', label: 'Job Domains', icon: Target },
  { value: '98%', label: 'User Satisfaction', icon: Star },
  { value: '12K+', label: 'Interviews Completed', icon: Trophy },
]

const domains = [
  'Software Engineering', 'Data Science', 'Machine Learning', 'Product Management',
  'DevOps', 'System Design', 'Frontend Dev', 'Backend Dev',
]

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden' }}>
      {/* Navbar */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        padding: '16px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(10,10,15,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Brain size={20} color="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem' }}>Mock Interview</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <SignedOut>
            <Link to="/sign-in" className="btn-secondary" style={{ padding: '9px 20px', fontSize: '0.85rem' }}>Sign In</Link>
            <Link to="/sign-up" className="btn-primary" style={{ padding: '9px 20px', fontSize: '0.85rem' }}>Get Started</Link>
          </SignedOut>
          <SignedIn>
            <Link to="/dashboard" className="btn-primary" style={{ padding: '9px 20px', fontSize: '0.85rem' }}>
              Dashboard <ArrowRight size={15} />
            </Link>
          </SignedIn>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '120px 40px 80px',
        textAlign: 'center',
        position: 'relative',
      }}>
        {/* Background glow */}
        <div style={{
          position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(124,106,247,0.12) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '30%', left: '20%',
          width: 300, height: 300,
          background: 'radial-gradient(circle, rgba(79,200,255,0.07) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />

        <div className="badge badge-accent" style={{ marginBottom: 24, animation: 'fadeUp 0.5s ease forwards' }}>
          <Zap size={12} /> Personalized Practice
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: 'clamp(2.8rem, 6vw, 5rem)',
          lineHeight: 1.1,
          marginBottom: 24,
          animation: 'fadeUp 0.5s 0.1s ease both',
          maxWidth: 800,
        }}>
          Practice With{' '}
          <span className="gradient-text">Expert</span>{' '}
          Evaluation
        </h1>

        <p style={{
          fontSize: '1.15rem',
          color: 'var(--text-secondary)',
          maxWidth: 560,
          lineHeight: 1.7,
          marginBottom: 40,
          animation: 'fadeUp 0.5s 0.2s ease both',
        }}>
          The cloud-enabled interview platform that adapts to your skill level, provides real-time evaluation, and generates personalized feedback to get you hired.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeUp 0.5s 0.3s ease both' }}>
          <SignedOut>
            <Link to="/sign-up" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
              Start Free Practice <ArrowRight size={18} />
            </Link>
            <Link to="/sign-in" className="btn-secondary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
              Sign In
            </Link>
          </SignedOut>
          <SignedIn>
            <Link to="/interview/new" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
              Start Interview <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard" className="btn-secondary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
              My Dashboard
            </Link>
          </SignedIn>
        </div>

        {/* Domain pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 48, animation: 'fadeUp 0.5s 0.4s ease both', maxWidth: 600 }}>
          {domains.map(d => (
            <span key={d} style={{
              padding: '6px 14px', borderRadius: 20,
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              fontSize: '0.78rem', color: 'var(--text-secondary)',
              fontFamily: 'var(--font-body)',
            }}>
              {d}
            </span>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '60px 40px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 40 }}>
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <Icon size={22} color="var(--accent)" style={{ marginBottom: 8 }} />
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.2rem', color: 'var(--text-primary)', marginBottom: 4 }}>{value}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '100px 40px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', marginBottom: 16 }}>
            Everything You Need to <span className="gradient-text">Succeed</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: 500, margin: '0 auto' }}>
            Built on a 50K+ question dataset with ML-powered evaluation and real-time adaptive difficulty.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `${color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
                border: `1px solid ${color}28`,
              }}>
                <Icon size={22} color={color} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', marginBottom: 8 }}>{title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>{desc}</p>
              <div style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 80, height: 80,
                background: `radial-gradient(circle, ${color}0a, transparent)`,
                borderRadius: '50%',
              }} />
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 40px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem', marginBottom: 12 }}>How It Works</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 48 }}>Three steps to interview mastery</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {[
              { step: '01', title: 'Choose Your Role', desc: 'Select domain, job role, and difficulty level' },
              { step: '02', title: 'Answer Questions', desc: 'AI generates adaptive questions and evaluates your answers in real time' },
              { step: '03', title: 'Get Feedback', desc: 'Receive detailed scoring, model answers, and an improvement roadmap' },
            ].map(({ step, title, desc }) => (
              <div key={step} style={{ position: 'relative' }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '3rem',
                  color: 'var(--border-light)', marginBottom: 12,
                }}>
                  {step}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 8, fontSize: '1.05rem' }}>{title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 40px', textAlign: 'center', position: 'relative' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(124,106,247,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', marginBottom: 16, maxWidth: 500, margin: '0 auto 16px' }}>
          Ready to Land Your <span className="gradient-text">Dream Job?</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Join thousands of candidates who improved their interview skills with AI.</p>
        <SignedOut>
          <Link to="/sign-up" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 36px' }}>
            Start for Free <ArrowRight size={18} />
          </Link>
        </SignedOut>
        <SignedIn>
          <Link to="/interview/new" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 36px' }}>
            Start Interview <ArrowRight size={18} />
          </Link>
        </SignedIn>
      </section>

      {/* Footer */}
      <footer style={{ padding: '24px 40px', borderTop: '1px solid var(--border)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
        © 2024 Mock Interview — Cloud Practice Platform.
      </footer>
    </div>
  )
}
