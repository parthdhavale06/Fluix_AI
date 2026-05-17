import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, BookOpen, Target, Trophy, Flame, Edit3, Bell, Moon, Sun, Shield, ChevronRight, Camera, Sparkles, Star } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useAppStore } from '../store/useAppStore'
import GlassCard from '../components/ui/GlassCard'
import { useToast } from '../components/ui/ToastProvider'

const SKILLS = [
  { name: 'Mathematics', level: 88, color: '#2563eb' },
  { name: 'Physics', level: 65, color: '#7c3aed' },
  { name: 'Chemistry', level: 82, color: '#059669' },
  { name: 'Biology', level: 74, color: '#d97706' },
  { name: 'History', level: 91, color: '#ef4444' },
  { name: 'Literature', level: 78, color: '#06b6d4' },
]

const GOALS = [
  { text: 'Score 90%+ in Mathematics', done: false },
  { text: 'Complete 100 quizzes', done: true },
  { text: 'Maintain a 30-day streak', done: false },
  { text: 'Master Calculus concepts', done: true },
]

const ACHIEVEMENTS = [
  { icon: '🔥', label: 'Streak Master', color: '#ef4444' },
  { icon: '🧠', label: 'Quiz Wizard', color: '#7c3aed' },
  { icon: '🏆', label: 'Top Scorer', color: '#d97706' },
]

type Tab = 'profile' | 'skills' | 'settings'

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const { darkMode, toggleDarkMode } = useAppStore()
  const { toast } = useToast()
  const [tab, setTab] = useState<Tab>('profile')
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.full_name || 'Student')
  const [notifications, setNotifications] = useState(true)
  const [emailDigest, setEmailDigest] = useState(false)

  const firstName = (user?.full_name || name).split(' ')[0]
  const avatarLetter = (user?.full_name || name)[0]?.toUpperCase() || 'S'

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'skills', label: 'Skills & Goals', icon: Target },
    { id: 'settings', label: 'Settings', icon: Shield },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Hero Banner */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        style={{
          borderRadius: 20, marginBottom: 24, overflow: 'hidden',
          background: 'linear-gradient(135deg,#1e40af 0%,#7c3aed 60%,#0891b2 100%)',
          backgroundSize: '200% 200%', animation: 'gradientShift 6s ease infinite',
          padding: '36px 32px 28px', position: 'relative',
        }}>
        <div style={{ position: 'absolute', top: -40, right: -20, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
        <div style={{ position: 'absolute', bottom: -30, left: 100, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, position: 'relative', flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <motion.div whileHover={{ scale: 1.05 }}
              style={{
                width: 90, height: 90, borderRadius: 24,
                background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
                border: '3px solid rgba(255,255,255,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 36, fontWeight: 800, color: 'white',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
              }}>
              {avatarLetter}
            </motion.div>
            <div style={{
              position: 'absolute', bottom: -4, right: -4,
              width: 22, height: 22, borderRadius: '50%', background: '#22c55e',
              border: '3px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            }} />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'white', letterSpacing: '-0.3px', fontFamily: 'Poppins, sans-serif' }}>
              {editing ? (
                <input value={name} onChange={e => setName(e.target.value)} onBlur={() => setEditing(false)} autoFocus
                  style={{ fontSize: 22, fontWeight: 800, color: 'white', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 8, padding: '2px 10px', outline: 'none', width: '100%', maxWidth: 300 }} />
              ) : (user?.full_name || name)}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 2 }}>{user?.email}</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
              <span style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(255,255,255,0.2)', fontSize: 12, fontWeight: 600, color: 'white' }}>⚡ Level 3 Learner</span>
              <span style={{ padding: '4px 12px', borderRadius: 20, background: 'rgba(255,255,255,0.2)', fontSize: 12, fontWeight: 600, color: 'white' }}>🔥 7-day streak</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setEditing(true)}
              style={{ padding: '9px 18px', borderRadius: 10, background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', color: 'white', cursor: 'pointer', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, backdropFilter: 'blur(8px)' }}>
              <Edit3 size={14} /> Edit Profile
            </motion.button>
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ display: 'flex', gap: 20, marginTop: 24, flexWrap: 'wrap', position: 'relative' }}>
          {[
            { label: 'Quizzes', value: '48', icon: '🧠' },
            { label: 'Avg Score', value: '82%', icon: '🎯' },
            { label: 'Study Hours', value: '36h', icon: '⏱️' },
            { label: 'Best Streak', value: '12 days', icon: '🔥' },
          ].map(s => (
            <div key={s.label} style={{ padding: '10px 18px', borderRadius: 12, background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', textAlign: 'center' }}>
              <div style={{ fontSize: 18 }}>{s.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'white', lineHeight: 1.2 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {tabs.map(t => (
          <motion.button key={t.id} whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
            onClick={() => setTab(t.id)}
            style={{
              padding: '9px 20px', borderRadius: 10, border: `1px solid ${tab === t.id ? '#2563eb' : 'var(--border)'}`,
              background: tab === t.id ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : 'var(--bg-card)',
              color: tab === t.id ? 'white' : 'var(--text-secondary)', cursor: 'pointer',
              fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 7,
              transition: 'all 0.2s',
            }}>
            <t.icon size={14} /> {t.label}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Profile Tab */}
        {tab === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Info */}
            <GlassCard style={{ padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                <User size={16} color="#2563eb" /> Personal Info
              </div>
              {[
                { label: 'Full Name', value: user?.full_name || name, icon: User },
                { label: 'Email', value: user?.email || 'student@fluix.ai', icon: Mail },
                { label: 'Member Since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : 'May 2026', icon: BookOpen },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(37,99,235,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <f.icon size={15} color="#2563eb" />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>{f.label}</div>
                    <div style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 600 }}>{f.value}</div>
                  </div>
                </div>
              ))}
            </GlassCard>

            {/* Achievements */}
            <GlassCard style={{ padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={16} color="#d97706" /> Achievements
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {ACHIEVEMENTS.map((a, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 12, background: `${a.color}10`, border: `1px solid ${a.color}33` }}>
                    <span style={{ fontSize: 24 }}>{a.icon}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{a.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Earned ✓</div>
                    </div>
                    <Star size={14} color={a.color} style={{ marginLeft: 'auto' }} />
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Skills Tab */}
        {tab === 'skills' && (
          <motion.div key="skills" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <GlassCard style={{ padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18 }}>🎓 Skill Levels</div>
              {SKILLS.map((s, i) => (
                <div key={s.name} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.level}%</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 10, background: 'var(--border-solid)', overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${s.level}%` }} transition={{ duration: 0.9, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                      style={{ height: '100%', borderRadius: 10, background: s.color }} />
                  </div>
                </div>
              ))}
            </GlassCard>

            <GlassCard style={{ padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18 }}>🎯 Learning Goals</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {GOALS.map((g, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, border: `1px solid ${g.done ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`, background: g.done ? 'rgba(16,185,129,0.06)' : 'var(--bg-card)' }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${g.done ? '#059669' : 'var(--border-solid)'}`, background: g.done ? '#059669' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {g.done && <span style={{ fontSize: 10, color: 'white', fontWeight: 900 }}>✓</span>}
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: g.done ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: g.done ? 'line-through' : 'none', flex: 1 }}>{g.text}</span>
                  </motion.div>
                ))}
              </div>
              <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 12, background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.15)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', marginBottom: 4 }}>
                  <Sparkles size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />AI Insight
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  You've completed 2/4 goals! Focus on consistent daily quizzes to hit your streak goal.
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Settings Tab */}
        {tab === 'settings' && (
          <motion.div key="settings" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <GlassCard style={{ padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18 }}>⚙️ Preferences</div>
              {[
                { label: 'Dark Mode', desc: 'Switch between light and dark theme', icon: darkMode ? Moon : Sun, value: darkMode, onChange: toggleDarkMode },
                { label: 'Push Notifications', desc: 'Study reminders and quiz alerts', icon: Bell, value: notifications, onChange: () => { setNotifications(v => !v); toast('success', notifications ? 'Notifications off' : 'Notifications on') } },
                { label: 'Weekly Email Digest', desc: 'Progress summary every Monday', icon: Mail, value: emailDigest, onChange: () => { setEmailDigest(v => !v); toast('info', 'Email preference saved') } },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(37,99,235,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <s.icon size={15} color="#2563eb" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{s.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.desc}</div>
                  </div>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={s.onChange}
                    style={{
                      width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                      background: s.value ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : 'var(--border-solid)',
                      position: 'relative', transition: 'background 0.2s', flexShrink: 0,
                    }}>
                    <motion.div animate={{ x: s.value ? 20 : 2 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      style={{ width: 18, height: 18, borderRadius: '50%', background: 'white', position: 'absolute', top: 3, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
                  </motion.button>
                </div>
              ))}
            </GlassCard>

            <GlassCard style={{ padding: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18 }}>🔐 Account</div>
              {[
                { label: 'Change Password', desc: 'Update your security credentials', color: '#2563eb' },
                { label: 'Export My Data', desc: 'Download your learning history', color: '#059669' },
                { label: 'Privacy Settings', desc: 'Control data sharing preferences', color: '#7c3aed' },
              ].map((a, i) => (
                <motion.div key={i} whileHover={{ x: 4 }} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: a.color, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{a.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.desc}</div>
                  </div>
                  <ChevronRight size={14} color="var(--text-muted)" />
                </motion.div>
              ))}
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={() => { signOut(); toast('info', 'Signed out successfully') }}
                style={{ width: '100%', marginTop: 20, padding: '11px', borderRadius: 11, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.06)', color: '#dc2626', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
                Sign Out
              </motion.button>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
