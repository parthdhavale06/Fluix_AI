import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, Cell } from 'recharts'
import { TrendingUp, Trophy, Flame, Star, Zap, Target, Award, BookOpen, Brain, Sparkles, Lock } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'

const scoreHistory = [
  { date: 'Week 1', score: 62, avg: 58 }, { date: 'Week 2', score: 68, avg: 62 },
  { date: 'Week 3', score: 71, avg: 65 }, { date: 'Week 4', score: 78, avg: 68 },
  { date: 'Week 5', score: 74, avg: 70 }, { date: 'Week 6', score: 85, avg: 72 },
  { date: 'Week 7', score: 88, avg: 74 }, { date: 'Week 8', score: 91, avg: 75 },
]

const subjectPerf = [
  { subject: 'Math', score: 88, fill: '#2563eb' },
  { subject: 'Science', score: 72, fill: '#7c3aed' },
  { subject: 'History', score: 91, fill: '#059669' },
  { subject: 'English', score: 78, fill: '#d97706' },
  { subject: 'Physics', score: 65, fill: '#ef4444' },
  { subject: 'Chemistry', score: 82, fill: '#06b6d4' },
]

const radarData = subjectPerf.map(s => ({ subject: s.subject, score: s.score }))

const BADGES = [
  { icon: '🔥', label: 'Streak Master', desc: '7-day streak', unlocked: true, color: '#ef4444' },
  { icon: '🧠', label: 'Quiz Wizard', desc: '50 quizzes done', unlocked: true, color: '#7c3aed' },
  { icon: '🏆', label: 'Top Scorer', desc: '90%+ accuracy', unlocked: true, color: '#d97706' },
  { icon: '📚', label: 'Bookworm', desc: '20h study time', unlocked: false, color: '#2563eb' },
  { icon: '⚡', label: 'Speed Demon', desc: 'Finish in under 1min', unlocked: false, color: '#059669' },
  { icon: '💎', label: 'Diamond Mind', desc: 'Perfect score x5', unlocked: false, color: '#06b6d4' },
]

const heatmapData = Array.from({ length: 28 }, (_, i) => ({ day: i, intensity: Math.random() > 0.3 ? Math.floor(Math.random() * 4) + 1 : 0 }))
const heatColors = ['var(--border-solid)', '#93c5fd', '#3b82f6', '#2563eb', '#1d4ed8']

const XP_LEVEL = 3
const XP_CURRENT = 2340
const XP_NEXT = 3000

const insights = [
  { emoji: '📈', title: 'Improving Rapidly', text: 'Your average score grew 29% in 8 weeks. You\'re in the top 15% of learners!' },
  { emoji: '⚠️', title: 'Weak Spot: Physics', text: '65% avg — 23 points below your best subject. Schedule 2 extra sessions/week.' },
  { emoji: '🎯', title: 'Consistency Pays', text: 'Your 7-day streak is your longest yet. Consistent practice drives 3× faster improvement.' },
]

export default function ProgressPage() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px', fontFamily: 'Poppins, sans-serif' }}>
          Progress <span className="gradient-text">Analytics</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Track your learning journey, XP, achievements, and performance trends</p>
      </div>

      {/* XP + Level bar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        style={{
          borderRadius: 20, padding: '24px 32px', marginBottom: 24,
          background: 'linear-gradient(135deg,#1e40af,#7c3aed,#0891b2)',
          backgroundSize: '200% 200%', animation: 'gradientShift 6s ease infinite',
          position: 'relative', overflow: 'hidden',
        }}>
        <div style={{ position: 'absolute', top: -30, right: -20, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', position: 'relative' }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>⚡</div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>Level {XP_LEVEL} — Advanced Learner</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'white' }}>{XP_CURRENT.toLocaleString()} XP</div>
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{XP_NEXT - XP_CURRENT} XP to Level {XP_LEVEL + 1}</div>
            </div>
            <div style={{ height: 10, borderRadius: 10, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${(XP_CURRENT / XP_NEXT) * 100}%` }} transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
                style={{ height: '100%', borderRadius: 10, background: 'linear-gradient(90deg,#fbbf24,#f59e0b)', boxShadow: '0 0 12px rgba(251,191,36,0.6)' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            {[
              { icon: '🔥', label: 'Streak', value: '7 days' },
              { icon: '🏆', label: 'Best', value: '94%' },
              { icon: '📚', label: 'Sessions', value: '48' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center', padding: '10px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
                <div style={{ fontSize: 20 }}>{s.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: 'white' }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, marginBottom: 20 }}>
        <GlassCard delay={0.1} style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#2563eb,#0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={15} color="white" />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Score Trend</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>vs. class average</div>
              </div>
            </div>
            <span className="badge badge-green">↑ 29% growth</span>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={scoreHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="yourGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="avgGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} formatter={(v: any, n?: any) => [`${v}%`, n === 'score' ? 'Your Score' : 'Class Avg']} />
              <Area type="monotone" dataKey="avg" stroke="#7c3aed" strokeWidth={1.5} fill="url(#avgGrad)" strokeDasharray="5 3" />
              <Area type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2.5} fill="url(#yourGrad)" dot={{ fill: '#2563eb', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard delay={0.15} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#7c3aed,#2563eb)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Target size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Subject Radar</div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
              <Radar dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Bar chart + Heatmap row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <GlassCard delay={0.2} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#059669,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Subject Scores</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={subjectPerf} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="subject" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} formatter={(v: any) => [`${v}%`]} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {subjectPerf.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Heatmap */}
        <GlassCard delay={0.25} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#ef4444,#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Activity Heatmap</div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Last 28 days of activity</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
            {heatmapData.map((d, i) => (
              <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.01 }}
                title={`Day ${i + 1}: ${d.intensity ? d.intensity + ' sessions' : 'No activity'}`}
                style={{ height: 28, borderRadius: 6, background: heatColors[d.intensity] || heatColors[0], cursor: 'default', transition: 'transform 0.15s' }}
                whileHover={{ scale: 1.2 }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
            <span>Less</span>
            {heatColors.map((c, i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 4, background: c }} />)}
            <span>More</span>
          </div>
        </GlassCard>
      </div>

      {/* Badges + AI Insights */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <GlassCard delay={0.3} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#d97706,#f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Achievements</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {BADGES.map((b, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.07 }}
                whileHover={b.unlocked ? { scale: 1.06 } : undefined}
                style={{
                  padding: '14px 8px', borderRadius: 14, textAlign: 'center',
                  border: `2px solid ${b.unlocked ? b.color + '44' : 'var(--border)'}`,
                  background: b.unlocked ? `${b.color}10` : 'var(--bg-card)',
                  opacity: b.unlocked ? 1 : 0.5, position: 'relative',
                }}>
                <div style={{ fontSize: 26 }}>{b.unlocked ? b.icon : '🔒'}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: b.unlocked ? 'var(--text-primary)' : 'var(--text-muted)', marginTop: 6, lineHeight: 1.3 }}>{b.label}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{b.desc}</div>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        <GlassCard delay={0.35} style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#f59e0b,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={15} color="white" />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>AI Analytics</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {insights.map((ins, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--primary-50)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 5 }}>{ins.emoji} {ins.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{ins.text}</div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>
    </motion.div>
  )
}
