import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { Mail, Lock, User, Eye, EyeOff, Zap, BrainCircuit, CalendarCheck, TrendingUp, Flame } from 'lucide-react'

const features = [
  { icon: BrainCircuit, text: 'AI-generated quizzes on any topic' },
  { icon: CalendarCheck, text: 'Smart study planning & scheduling' },
  { icon: TrendingUp, text: 'Detailed progress analytics' },
  { icon: Flame, text: 'Daily streaks & achievements' },
]

export default function AuthPage() {
  const { user, signIn, signUp, signInDemo } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    if (mode === 'login') {
      const { error } = await signIn(email, password)
      if (error) setError(error.message)
    } else {
      if (!fullName.trim()) { setError('Please enter your full name'); setLoading(false); return }
      if (password.length < 6) { setError('Password must be at least 6 characters'); setLoading(false); return }
      const { error } = await signUp(email, password, fullName)
      if (error) setError(error.message)
      else setSuccess('Account created! Check your email to confirm, then sign in.')
    }
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif', background: 'var(--bg)' }}>
      {/* Left panel */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '48px 56px', position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 40%, #0c1445 100%)',
        }}
      >
        {/* Background blobs */}
        <div style={{ position: 'absolute', top: -80, left: -80, width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%)', animation: 'blobMove 10s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: -60, right: -40, width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', animation: 'blobMove 14s ease-in-out infinite reverse' }} />

        <div style={{ position: 'relative' }}>
          {/* Brand */}
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 56 }}>
            <div style={{ width: 44, height: 44, borderRadius: 13, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(37,99,235,0.4)' }}>
              <Zap size={22} color="white" fill="white" />
            </div>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'white', fontFamily: 'Poppins, sans-serif', letterSpacing: '-0.3px' }}>Fluix AI</span>
          </motion.div>

          {/* Hero text */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h1 style={{ fontSize: 44, fontWeight: 800, color: 'white', lineHeight: 1.15, letterSpacing: '-1.5px', marginBottom: 18, fontFamily: 'Poppins, sans-serif' }}>
              Learn Smarter,<br />
              <span style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Not Harder</span>
            </h1>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, maxWidth: 420, marginBottom: 48 }}>
              AI-powered quizzes, personalized study plans, and deep analytics to supercharge your learning journey.
            </p>
          </motion.div>

          {/* Features */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, backdropFilter: 'blur(8px)' }}>
                  <f.icon size={17} color="#60a5fa" />
                </div>
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>{f.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Right panel */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{ width: 500, minWidth: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: 'var(--bg)' }}
      >
        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Tab switcher */}
          <div style={{ display: 'flex', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 4, marginBottom: 32, gap: 4 }}>
            {(['login', 'signup'] as const).map(m => (
              <motion.button key={m} onClick={() => { setMode(m); setError(''); setSuccess('') }}
                whileTap={{ scale: 0.97 }}
                style={{
                  flex: 1, padding: '9px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  background: mode === m ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : 'transparent',
                  color: mode === m ? 'white' : 'var(--text-muted)',
                  transition: 'all 0.2s', position: 'relative',
                }}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </motion.button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px', fontFamily: 'Poppins, sans-serif' }}>
                  {mode === 'login' ? 'Welcome back 👋' : 'Create account 🚀'}
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 5 }}>
                  {mode === 'login' ? 'Sign in to continue your learning journey' : 'Join thousands of learners today'}
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {mode === 'signup' && (
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>Full Name</label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <User size={15} style={{ position: 'absolute', left: 13, color: 'var(--text-muted)', pointerEvents: 'none' }} />
                      <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="John Doe" required
                        style={{ width: '100%', padding: '11px 13px 11px 38px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', transition: 'border 0.2s' }}
                        onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>Email</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Mail size={15} style={{ position: 'absolute', left: 13, color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required
                      style={{ width: '100%', padding: '11px 13px 11px 38px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', transition: 'border 0.2s' }}
                      onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>Password</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <Lock size={15} style={{ position: 'absolute', left: 13, color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
                      style={{ width: '100%', padding: '11px 40px 11px 38px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none', transition: 'border 0.2s' }}
                      onFocus={e => e.target.style.borderColor = '#2563eb'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, display: 'flex' }}>
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                    style={{ padding: '11px 14px', borderRadius: 10, background: 'var(--error-50)', border: '1px solid var(--error-100)', color: 'var(--error-600)', fontSize: 13, fontWeight: 500 }}>
                    ⚠️ {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                    style={{ padding: '11px 14px', borderRadius: 10, background: 'var(--success-50)', border: '1px solid var(--success-100)', color: 'var(--success-600)', fontSize: 13, fontWeight: 500 }}>
                    ✅ {success}
                  </motion.div>
                )}

                <motion.button type="submit" disabled={loading} whileHover={!loading ? { scale: 1.01, boxShadow: '0 10px 28px rgba(37,99,235,0.4)' } : undefined} whileTap={{ scale: 0.98 }}
                  style={{
                    padding: '13px', background: loading ? 'var(--border-solid)' : 'linear-gradient(135deg,#2563eb,#7c3aed)',
                    color: 'white', border: 'none', borderRadius: 11, fontSize: 15, fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    transition: 'background 0.2s', marginTop: 4,
                  }}>
                  {loading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                      style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white' }} />
                  ) : (
                    <>{mode === 'login' ? '🚀 Sign In' : '✨ Create Account'}</>
                  )}
                </motion.button>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0' }}>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>or</span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                </div>

                {/* Demo login */}
                <motion.button type="button"
                  whileHover={{ scale: 1.01, boxShadow: '0 8px 24px rgba(16,185,129,0.25)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={signInDemo}
                  style={{
                    padding: '13px', background: 'linear-gradient(135deg,#059669,#06b6d4)',
                    color: 'white', border: 'none', borderRadius: 11, fontSize: 15, fontWeight: 700,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}>
                  ⚡ Try Demo — No Login Needed
                </motion.button>
              </form>

              <div style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>
                {mode === 'login' ? (
                  <span>Don't have an account?{' '}
                    <button onClick={() => { setMode('signup'); setError(''); setSuccess('') }} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Sign up free</button>
                  </span>
                ) : (
                  <span>Already have an account?{' '}
                    <button onClick={() => { setMode('login'); setError(''); setSuccess('') }} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>Sign in</button>
                  </span>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
