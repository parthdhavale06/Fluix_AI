import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, stagger, useAnimate } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'
import { BrainCircuit, CalendarCheck, Trophy, Flame, TrendingUp, Clock, ArrowRight, Target, Sparkles, BookOpen, Zap, Star, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import StatCard from '../components/ui/StatCard'
import GlassCard from '../components/ui/GlassCard'
import type { Result, UserStreak } from '../types'

const subjectData = [
  { subject: 'Math', score: 85 }, { subject: 'Science', score: 72 },
  { subject: 'History', score: 90 }, { subject: 'English', score: 78 },
  { subject: 'Physics', score: 65 }, { subject: 'Chemistry', score: 80 },
]

const aiInsights = [
  { icon: '🎯', title: 'Focus Area', text: 'Physics needs attention — 65% avg. Try 3 focused quizzes this week.' },
  { icon: '🔥', title: 'Streak Tip', text: 'You\'re close to a 7-day streak! Just 2 more days to earn a badge.' },
  { icon: '📈', title: 'Growth Trend', text: 'Your scores improved 12% this week. Keep the momentum going!' },
]

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } }
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [results, setResults] = useState<Result[]>([])
  const [streak, setStreak] = useState<UserStreak | null>(null)
  const [chartData, setChartData] = useState<{ date: string; score: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    Promise.all([fetchResults(), fetchStreak()]).finally(() => setLoading(false))
  }, [user])

  async function fetchResults() {
    const { data } = await supabase
      .from('results').select('*, quizzes(topic, difficulty)')
      .eq('user_id', user!.id).order('completed_at', { ascending: false }).limit(20)
    if (data) {
      setResults(data as Result[])
      setChartData(data.slice().reverse().slice(-7).map(r => ({
        date: new Date(r.completed_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        score: Math.round((r.score / r.total_questions) * 100),
      })))
    }
  }

  async function fetchStreak() {
    const { data } = await supabase.from('user_streaks').select('*').eq('user_id', user!.id).maybeSingle()
    if (data) setStreak(data as UserStreak)
  }

  const avgScore = results.length ? Math.round(results.reduce((a, r) => a + (r.score / r.total_questions) * 100, 0) / results.length) : 0
  const studyHours = results.reduce((a, r) => a + r.time_taken / 3600, 0)

  const stats = [
    { label: 'Study Hours', value: studyHours.toFixed(1), icon: Clock, gradient: 'linear-gradient(135deg,#2563eb,#0891b2)', trend: 8 },
    { label: 'Day Streak', value: streak?.current_streak || 0, icon: Flame, gradient: 'linear-gradient(135deg,#ef4444,#f97316)', trend: 3 },
    { label: 'Quiz Accuracy', value: `${avgScore}%`, icon: Trophy, gradient: 'linear-gradient(135deg,#059669,#06b6d4)', trend: 12 },
    { label: 'Quizzes Taken', value: results.length, icon: BrainCircuit, gradient: 'linear-gradient(135deg,#7c3aed,#2563eb)', trend: 5 },
  ]

  const mockChartData = chartData.length > 0 ? chartData : [
    { date: 'Mon', score: 72 }, { date: 'Tue', score: 68 }, { date: 'Wed', score: 85 },
    { date: 'Thu', score: 79 }, { date: 'Fri', score: 91 }, { date: 'Sat', score: 88 }, { date: 'Sun', score: 94 },
  ]

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1280 }}>

      {/* Hero greeting */}
      <motion.div variants={itemVariants} style={{
        borderRadius: 20, padding: '28px 32px',
        background: 'linear-gradient(135deg,#1e40af 0%,#7c3aed 50%,#0891b2 100%)',
        backgroundSize: '200% 200%',
        animation: 'gradientShift 6s ease infinite',
        position: 'relative', overflow: 'hidden',
        boxShadow: '0 16px 48px rgba(37,99,235,0.35)',
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -30, right: 120, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500, marginBottom: 6 }}>
              {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', letterSpacing: '-0.5px', fontFamily: 'Poppins, sans-serif', lineHeight: 1.2 }}>
              {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'},{' '}
              {user?.full_name?.split(' ')[0] || 'Student'}! 👋
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: 8, fontSize: 15 }}>Ready to level up today? Your brain is your superpower.</p>
          </div>
          {streak && streak.current_streak > 0 && (
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{
                background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: 16, padding: '14px 20px', textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 28 }}>🔥</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>{streak.current_streak}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>Day Streak</div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} delay={i * 0.08} />
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Score chart */}
        <GlassCard delay={0.2} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#2563eb,#0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={16} color="white" />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Score Trend</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Last 7 sessions</div>
              </div>
            </div>
            <span className="badge badge-green">↑ 12% this week</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={mockChartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`, 'Score']} />
              <Area type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ fill: '#2563eb', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Subject radar */}
        <GlassCard delay={0.25} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Target size={16} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Subject Performance</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Across all topics</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={subjectData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <Radar name="Score" dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Bottom Row: AI Insights + Quick Actions + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
        {/* AI Insights */}
        <GlassCard delay={0.3} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#f59e0b,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>AI Insights</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {aiInsights.map((ins, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                style={{
                  padding: '12px 14px', borderRadius: 12,
                  background: 'var(--primary-50)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {ins.icon} {ins.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{ins.text}</div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* Quick Actions */}
        <GlassCard delay={0.35} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#059669,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Quick Actions</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { to: '/quiz', icon: BrainCircuit, label: 'Generate Quiz', sub: 'AI-powered questions', grad: 'linear-gradient(135deg,#2563eb,#7c3aed)' },
              { to: '/planner', icon: CalendarCheck, label: 'Plan Session', sub: 'Organize study time', grad: 'linear-gradient(135deg,#059669,#06b6d4)' },
              { to: '/progress', icon: TrendingUp, label: 'View Progress', sub: 'Track your growth', grad: 'linear-gradient(135deg,#d97706,#ef4444)' },
            ].map(action => (
              <Link key={action.to} to={action.to} style={{ textDecoration: 'none' }}>
                <motion.div
                  whileHover={{ x: 4, background: 'var(--bg-card-hover)' }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '11px 13px',
                    border: '1px solid var(--border)', borderRadius: 11,
                    background: 'var(--bg-card)', cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: action.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <action.icon size={16} color="white" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{action.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{action.sub}</div>
                  </div>
                  <ChevronRight size={14} color="var(--text-muted)" />
                </motion.div>
              </Link>
            ))}
          </div>
        </GlassCard>

        {/* Recent Quizzes */}
        <GlassCard delay={0.4} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Star size={15} color="white" />
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Recent Quizzes</div>
            </div>
            <Link to="/progress" style={{ fontSize: 12, color: 'var(--primary-600)', textDecoration: 'none', fontWeight: 600 }}>See all</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {loading ? (
              [1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 48, borderRadius: 10 }} />)
            ) : results.length > 0 ? results.slice(0, 4).map(r => {
              const pct = Math.round((r.score / r.total_questions) * 100)
              return (
                <div key={r.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {(r as any).quizzes?.topic || 'Quiz'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(r.completed_at).toLocaleDateString()}</div>
                  </div>
                  <div style={{
                    fontSize: 13, fontWeight: 700, padding: '3px 10px', borderRadius: 8,
                    background: pct >= 70 ? 'rgba(16,185,129,0.12)' : pct >= 40 ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
                    color: pct >= 70 ? '#059669' : pct >= 40 ? '#d97706' : '#dc2626',
                  }}>{pct}%</div>
                </div>
              )
            }) : (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                <BookOpen size={28} style={{ marginBottom: 8, opacity: 0.4 }} />
                <div>No quizzes yet</div>
                <Link to="/quiz" style={{ fontSize: 12, color: 'var(--primary-600)', fontWeight: 600, textDecoration: 'none' }}>Take your first quiz →</Link>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </motion.div>
  )
}
