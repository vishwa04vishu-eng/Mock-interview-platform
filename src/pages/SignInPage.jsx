import { SignIn } from '@clerk/clerk-react'
import { Brain } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function SignInPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      background: 'var(--bg-primary)',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'fixed', top: '30%', left: '50%', transform: 'translateX(-50%)',
        width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(124,106,247,0.1) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none', zIndex: 0,
      }} />

      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, zIndex: 1 }}>
        <div style={{
          width: 40, height: 40,
          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
          borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Brain size={22} color="white" />
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)' }}>Mock Interview</span>
      </Link>

      <div style={{ zIndex: 1 }}>
        <SignIn
          routing="path"
          path="/sign-in"
          afterSignInUrl="/dashboard"
          appearance={{
            variables: {
              colorPrimary: '#7c6af7',
              colorBackground: '#16161f',
              colorInputBackground: '#111118',
              colorText: '#f0f0fa',
              colorTextSecondary: '#9090b0',
              colorInputText: '#f0f0fa',
              colorNeutral: '#2a2a3d',
              borderRadius: '10px',
              fontFamily: 'DM Sans, sans-serif',
            },
            elements: {
              card: { boxShadow: '0 8px 40px rgba(0,0,0,0.4)', border: '1px solid #2a2a3d' },
              headerTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700 },
              socialButtonsBlockButton: { border: '1px solid #2a2a3d' },
              formFieldInput: { border: '1px solid #2a2a3d' },
              footerActionLink: { color: '#7c6af7' },
            },
          }}
        />
      </div>
    </div>
  )
}
