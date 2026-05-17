import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CalendarCheck, Plus, Trash2, CheckCircle, Clock, Sparkles, Play, Pause, RotateCcw, ChevronDown, ChevronUp, Flag } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import { useToast } from '../components/ui/ToastProvider'

type Priority = 'high' | 'medium' | 'low'
interface Task { id: string; subject: string; topic: string; duration: number; priority: Priority; done: boolean; day: string }

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const PRIORITY_CFG: Record<Priority, { color: string; bg: string; label: string }> = {
  high: { color: '#dc2626', bg: 'rgba(239,68,68,0.1)', label: 'High' },
  medium: { color: '#d97706', bg: 'rgba(245,158,11,0.1)', label: 'Medium' },
  low: { color: '#059669', bg: 'rgba(16,185,129,0.1)', label: 'Low' },
}

const AI_SUGGESTIONS = [
  { icon: '🧮', subject: 'Mathematics', topic: 'Calculus Derivatives', duration: 45, priority: 'high' as Priority },
  { icon: '⚗️', subject: 'Chemistry', topic: 'Organic Reactions', duration: 30, priority: 'medium' as Priority },
  { icon: '📖', subject: 'Literature', topic: 'Essay Structure', duration: 20, priority: 'low' as Priority },
  { icon: '🔭', subject: 'Physics', topic: 'Quantum Mechanics', duration: 60, priority: 'high' as Priority },
]

const SEED_TASKS: Task[] = [
  { id: '1', subject: 'Mathematics', topic: 'Linear Algebra', duration: 60, priority: 'high', done: false, day: 'Mon' },
  { id: '2', subject: 'Physics', topic: 'Thermodynamics', duration: 45, priority: 'medium', done: true, day: 'Mon' },
  { id: '3', subject: 'Chemistry', topic: 'Periodic Table', duration: 30, priority: 'low', done: false, day: 'Tue' },
  { id: '4', subject: 'Biology', topic: 'Cell Division', duration: 40, priority: 'high', done: false, day: 'Wed' },
  { id: '5', subject: 'History', topic: 'World War II', duration: 50, priority: 'medium', done: false, day: 'Thu' },
]

export default function StudyPlannerPage() {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS)
  const [activeDay, setActiveDay] = useState('Mon')
  const [showAdd, setShowAdd] = useState(false)
  const [pomActive, setPomActive] = useState(false)
  const [pomTime, setPomTime] = useState(25 * 60)
  const [pomMode, setPomMode] = useState<'work' | 'break'>('work')
  const pomRef = useRef<any>(null)

  // New task form state
  const [form, setForm] = useState({ subject: '', topic: '', duration: 30, priority: 'medium' as Priority, day: 'Mon' })

  useEffect(() => {
    if (pomActive) {
      pomRef.current = setInterval(() => {
        setPomTime(t => {
          if (t <= 1) {
            clearInterval(pomRef.current)
            setPomActive(false)
            const next = pomMode === 'work' ? 'break' : 'work'
            setPomMode(next)
            setPomTime(next === 'work' ? 25 * 60 : 5 * 60)
            toast('success', next === 'break' ? '🎉 Break time! 5 min rest' : '💪 Back to work! 25 min session')
            return next === 'work' ? 25 * 60 : 5 * 60
          }
          return t - 1
        })
      }, 1000)
    } else clearInterval(pomRef.current)
    return () => clearInterval(pomRef.current)
  }, [pomActive, pomMode])

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const pomPct = pomMode === 'work' ? ((25 * 60 - pomTime) / (25 * 60)) * 100 : ((5 * 60 - pomTime) / (5 * 60)) * 100

  const dayTasks = tasks.filter(t => t.day === activeDay)
  const totalMins = tasks.reduce((a, t) => a + t.duration, 0)
  const doneTasks = tasks.filter(t => t.done).length

  function addTask() {
    if (!form.subject || !form.topic) { toast('warning', 'Fill in subject and topic'); return }
    setTasks(prev => [...prev, { ...form, id: Date.now().toString(), done: false }])
    setShowAdd(false)
    setForm({ subject: '', topic: '', duration: 30, priority: 'medium', day: 'Mon' })
    toast('success', 'Task added!', `${form.subject} — ${form.topic}`)
  }

  function toggleTask(id: string) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  function deleteTask(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id))
    toast('info', 'Task removed')
  }

  function addSuggestion(s: typeof AI_SUGGESTIONS[0]) {
    setTasks(prev => [...prev, { id: Date.now().toString(), subject: s.subject, topic: s.topic, duration: s.duration, priority: s.priority, done: false, day: activeDay }])
    toast('success', 'AI suggestion added!', `${s.subject} — ${s.topic}`)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 1280 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px', fontFamily: 'Poppins, sans-serif' }}>
            Study <span className="gradient-text">Planner</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Organize your sessions, track progress, and stay focused</p>
        </div>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={() => setShowAdd(true)}
          className="btn-primary" style={{ padding: '10px 20px' }}>
          <Plus size={16} /> Add Task
        </motion.button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Left: Weekly planner */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              { label: 'Total Study Time', value: `${Math.floor(totalMins / 60)}h ${totalMins % 60}m`, icon: Clock, color: '#2563eb', grad: 'linear-gradient(135deg,#2563eb,#0891b2)' },
              { label: 'Tasks Completed', value: `${doneTasks}/${tasks.length}`, icon: CheckCircle, color: '#059669', grad: 'linear-gradient(135deg,#059669,#06b6d4)' },
              { label: 'Completion Rate', value: `${tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0}%`, icon: Flag, color: '#7c3aed', grad: 'linear-gradient(135deg,#7c3aed,#2563eb)' },
            ].map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: s.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 6px 16px ${s.color}44` }}>
                  <s.icon size={20} color="white" />
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Day selector */}
          <div style={{ display: 'flex', gap: 8 }}>
            {DAYS.map(day => {
              const cnt = tasks.filter(t => t.day === day).length
              const active = activeDay === day
              return (
                <motion.button key={day} whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveDay(day)}
                  style={{
                    flex: 1, padding: '10px 4px', borderRadius: 12,
                    border: `2px solid ${active ? '#2563eb' : 'var(--border)'}`,
                    background: active ? 'linear-gradient(135deg,#2563eb,#7c3aed)' : 'var(--bg-card)',
                    color: active ? 'white' : 'var(--text-secondary)',
                    cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                  }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{day}</div>
                  {cnt > 0 && <div style={{ fontSize: 10, opacity: active ? 0.8 : 0.6, marginTop: 2 }}>{cnt} tasks</div>}
                </motion.button>
              )
            })}
          </div>

          {/* Task list */}
          <GlassCard style={{ padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span><CalendarCheck size={16} style={{ marginRight: 8, color: '#2563eb', verticalAlign: 'middle' }} />{activeDay}'s Schedule</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{dayTasks.length} tasks</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <AnimatePresence>
                {dayTasks.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
                    <CalendarCheck size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                    <div style={{ fontSize: 14 }}>No tasks for {activeDay}</div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>Add a task or pick an AI suggestion →</div>
                  </div>
                ) : dayTasks.map((task, i) => {
                  const pc = PRIORITY_CFG[task.priority]
                  return (
                    <motion.div key={task.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.05 }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '14px 16px', borderRadius: 12,
                        border: `1px solid ${task.done ? 'var(--border)' : pc.color + '44'}`,
                        background: task.done ? 'var(--bg-card)' : pc.bg,
                        opacity: task.done ? 0.6 : 1, transition: 'all 0.2s',
                      }}>
                      <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }} onClick={() => toggleTask(task.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0, color: task.done ? '#059669' : 'var(--border-solid)' }}>
                        <CheckCircle size={20} />
                      </motion.button>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', textDecoration: task.done ? 'line-through' : 'none' }}>{task.subject}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{task.topic} · {task.duration} min</div>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: pc.bg, color: pc.color, flexShrink: 0 }}>{pc.label}</span>
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => deleteTask(task.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, flexShrink: 0 }}>
                        <Trash2 size={14} />
                      </motion.button>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          </GlassCard>

          {/* Subject progress */}
          <GlassCard style={{ padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18 }}>📊 Weekly Progress by Subject</div>
            {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History'].map((sub, i) => {
              const subTasks = tasks.filter(t => t.subject === sub)
              const pct = subTasks.length ? Math.round((subTasks.filter(t => t.done).length / subTasks.length) * 100) : 0
              const colors = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626']
              return (
                <div key={sub} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{sub}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: colors[i] }}>{pct}%</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 10, background: 'var(--border-solid)', overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                      style={{ height: '100%', borderRadius: 10, background: colors[i] }} />
                  </div>
                </div>
              )
            })}
          </GlassCard>
        </div>

        {/* Right: Pomodoro + AI suggestions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Pomodoro */}
          <GlassCard style={{ padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20 }}>
              🍅 Pomodoro Timer
            </div>
            <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 20px' }}>
              <svg width="140" height="140" style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}>
                <circle cx="70" cy="70" r="60" fill="none" stroke="var(--border-solid)" strokeWidth="8" />
                <motion.circle cx="70" cy="70" r="60" fill="none"
                  stroke={pomMode === 'work' ? '#2563eb' : '#059669'} strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 60}`}
                  strokeDashoffset={`${2 * Math.PI * 60 * (1 - pomPct / 100)}`}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{fmtTime(pomTime)}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, fontWeight: 600, textTransform: 'uppercase' }}>{pomMode}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setPomActive(a => !a)}
                className="btn-primary" style={{ padding: '9px 20px' }}>
                {pomActive ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Start</>}
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setPomActive(false); setPomTime(pomMode === 'work' ? 25 * 60 : 5 * 60) }}
                className="btn-ghost" style={{ padding: '9px 14px' }}>
                <RotateCcw size={15} />
              </motion.button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'center' }}>
              {['work', 'break'].map(m => (
                <button key={m} onClick={() => { setPomActive(false); setPomMode(m as any); setPomTime(m === 'work' ? 25 * 60 : 5 * 60) }}
                  style={{ padding: '5px 14px', borderRadius: 20, border: `1px solid ${pomMode === m ? '#2563eb' : 'var(--border)'}`, background: pomMode === m ? 'rgba(37,99,235,0.1)' : 'transparent', color: pomMode === m ? '#2563eb' : 'var(--text-muted)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  {m === 'work' ? '25m Work' : '5m Break'}
                </button>
              ))}
            </div>
          </GlassCard>

          {/* AI Suggestions */}
          <GlassCard style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#f59e0b,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={14} color="white" />
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>AI Suggestions</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {AI_SUGGESTIONS.map((s, i) => (
                <motion.div key={i} whileHover={{ x: 3 }} style={{
                  padding: '12px 14px', borderRadius: 12, border: '1px solid var(--border)',
                  background: 'var(--bg-card)', display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ fontSize: 20 }}>{s.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.topic}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.subject} · {s.duration}min</div>
                  </div>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => addSuggestion(s)}
                    style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Plus size={14} color="white" />
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
            onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ background: 'var(--bg-card-solid)', borderRadius: 20, padding: 28, width: '100%', maxWidth: 460, border: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>➕ Add Study Task</h3>
              {[
                { label: 'Subject', key: 'subject', placeholder: 'e.g. Mathematics' },
                { label: 'Topic', key: 'topic', placeholder: 'e.g. Integration Techniques' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>{f.label}</label>
                  <input value={(form as any)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }} />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Duration (min)</label>
                  <input type="number" value={form.duration} min={5} max={180} onChange={e => setForm(p => ({ ...p, duration: +e.target.value }))}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }} />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Priority</label>
                  <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value as Priority }))}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}>
                    <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Day</label>
                  <select value={form.day} onChange={e => setForm(p => ({ ...p, day: e.target.value }))}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, outline: 'none' }}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setShowAdd(false)} className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={addTask} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Add Task</motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
