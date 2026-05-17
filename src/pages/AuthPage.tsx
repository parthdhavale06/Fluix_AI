import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { BookOpen, Mail, Lock, User, Eye, EyeOff, Zap } from 'lucide-react'

export default function AuthPage() {
  const { user, signIn, signUp } = useAuth()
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
      else setSuccess('Account created! You can now sign in.')
    }
    setLoading(false)
  }

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <div style={styles.logo}>
            <Zap size={24} color="white" />
          </div>
          <span style={styles.brandName}>Fluix AI</span>
        </div>
        <div style={styles.heroText}>
          <h1 style={styles.heroTitle}>Learn Smarter,<br />Not Harder</h1>
          <p style={styles.heroSub}>AI-powered quizzes and personalized study plans to accelerate your learning journey.</p>
        </div>
        <div style={styles.features}>
          {[
            { icon: '🧠', text: 'AI-generated quizzes on any topic' },
            { icon: '📅', text: 'Smart study planning & scheduling' },
            { icon: '📊', text: 'Detailed progress analytics' },
            { icon: '🔥', text: 'Daily streaks & motivation' },
          ].map((f, i) => (
            <div key={i} style={styles.featureItem}>
              <span style={styles.featureIcon}>{f.icon}</span>
              <span style={styles.featureText}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h2 style={styles.cardTitle}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
            <p style={styles.cardSub}>{mode === 'login' ? 'Sign in to continue learning' : 'Start your learning journey'}</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            {mode === 'signup' && (
              <div style={styles.field}>
                <label style={styles.label}>Full Name</label>
                <div style={styles.inputWrap}>
                  <User size={16} style={styles.inputIcon} />
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="John Doe"
                    style={styles.input}
                    required
                  />
                </div>
              </div>
            )}
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <div style={styles.inputWrap}>
                <Mail size={16} style={styles.inputIcon} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={styles.input}
                  required
                />
              </div>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <div style={styles.inputWrap}>
                <Lock size={16} style={styles.inputIcon} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ ...styles.input, paddingRight: '40px' }}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <div style={styles.errorBox}>{error}</div>}
            {success && <div style={styles.successBox}>{success}</div>}

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? <span style={styles.btnLoader} /> : (mode === 'login' ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          <div style={styles.switchMode}>
            {mode === 'login' ? (
              <span>Don't have an account? <button onClick={() => { setMode('signup'); setError(''); setSuccess('') }} style={styles.linkBtn}>Sign up</button></span>
            ) : (
              <span>Already have an account? <button onClick={() => { setMode('login'); setError(''); setSuccess('') }} style={styles.linkBtn}>Sign in</button></span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left: {
    flex: 1, background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #0891b2 100%)',
    padding: '48px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '40px',
  },
  brand: { display: 'flex', alignItems: 'center', gap: '12px' },
  logo: {
    width: '44px', height: '44px', borderRadius: '12px',
    background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  brandName: { color: 'white', fontSize: '24px', fontWeight: '700', letterSpacing: '-0.5px' },
  heroText: { color: 'white' },
  heroTitle: { fontSize: '42px', fontWeight: '700', lineHeight: '1.2', marginBottom: '16px', letterSpacing: '-1px' },
  heroSub: { fontSize: '18px', opacity: 0.85, lineHeight: '1.6' },
  features: { display: 'flex', flexDirection: 'column', gap: '16px' },
  featureItem: { display: 'flex', alignItems: 'center', gap: '14px' },
  featureIcon: { fontSize: '20px', width: '36px', height: '36px', background: 'rgba(255,255,255,0.15)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  featureText: { color: 'rgba(255,255,255,0.9)', fontSize: '15px' },
  right: {
    width: '480px', minWidth: '380px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '32px', background: 'var(--bg)',
  },
  card: { width: '100%', maxWidth: '400px' },
  cardHeader: { marginBottom: '32px' },
  cardTitle: { fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.5px' },
  cardSub: { color: 'var(--text-secondary)', fontSize: '15px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '12px', color: 'var(--text-muted)', pointerEvents: 'none' },
  input: {
    width: '100%', padding: '10px 12px 10px 38px',
    border: '1.5px solid var(--border)', borderRadius: '8px',
    fontSize: '15px', background: 'var(--bg-card)', color: 'var(--text-primary)',
    outline: 'none', transition: 'border-color 0.15s',
    fontFamily: 'Inter, sans-serif',
  },
  eyeBtn: {
    position: 'absolute', right: '12px', background: 'none', border: 'none',
    cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: '4px',
  },
  errorBox: {
    padding: '12px 14px', borderRadius: '8px', background: 'var(--error-50)',
    border: '1px solid var(--error-100)', color: 'var(--error-600)', fontSize: '14px',
  },
  successBox: {
    padding: '12px 14px', borderRadius: '8px', background: 'var(--success-50)',
    border: '1px solid var(--success-100)', color: 'var(--success-600)', fontSize: '14px',
  },
  submitBtn: {
    padding: '12px', background: 'var(--primary-600)', color: 'white',
    border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600',
    cursor: 'pointer', transition: 'background 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '46px', fontFamily: 'Inter, sans-serif',
  },
  btnLoader: {
    width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white', borderRadius: '50%', display: 'inline-block',
    animation: 'spin 0.8s linear infinite',
  },
  switchMode: { marginTop: '24px', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' },
  linkBtn: { background: 'none', border: 'none', color: 'var(--primary-600)', cursor: 'pointer', fontWeight: '600', fontSize: '14px', fontFamily: 'Inter, sans-serif' },
}
