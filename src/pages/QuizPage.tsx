import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BrainCircuit, Sparkles, Clock, ChevronRight, CheckCircle, XCircle, Trophy, RotateCcw, Zap, Target, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../components/ui/ToastProvider'
import GlassCard from '../components/ui/GlassCard'
import confetti from 'canvas-confetti'

type Mode = 'Practice' | 'Timed' | 'Flashcards'
type Difficulty = 'easy' | 'medium' | 'hard'
type Stage = 'setup' | 'loading' | 'quiz' | 'results'

interface Question { question: string; options: string[]; correct: number; explanation: string }

const mockQuestions: Question[] = [
  { question: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi Apparatus'], correct: 1, explanation: 'Mitochondria produce ATP through cellular respiration, earning them the nickname "powerhouse of the cell".' },
  { question: 'What is Newton\'s Second Law of Motion?', options: ['Every action has an equal reaction', 'F = ma', 'Objects at rest stay at rest', 'Energy cannot be created or destroyed'], correct: 1, explanation: 'Newton\'s Second Law states that Force equals mass times acceleration (F = ma).' },
  { question: 'What is the chemical formula for water?', options: ['CO2', 'H2O2', 'H2O', 'NaCl'], correct: 2, explanation: 'Water is composed of two hydrogen atoms and one oxygen atom, giving it the formula H2O.' },
  { question: 'Who wrote "Romeo and Juliet"?', options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'], correct: 1, explanation: 'Romeo and Juliet was written by William Shakespeare, likely between 1594 and 1596.' },
  { question: 'What is the speed of light in a vacuum?', options: ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'], correct: 1, explanation: 'The speed of light in a vacuum is approximately 3×10⁸ meters per second (299,792,458 m/s).' },
]

const difficultyConfig = {
  easy: { color: '#059669', bg: 'rgba(16,185,129,0.12)', label: 'Easy', emoji: '🟢' },
  medium: { color: '#d97706', bg: 'rgba(245,158,11,0.12)', label: 'Medium', emoji: '🟡' },
  hard: { color: '#dc2626', bg: 'rgba(239,68,68,0.12)', label: 'Hard', emoji: '🔴' },
}

const modeConfig: { id: Mode; icon: any; label: string; desc: string; color: string }[] = [
  { id: 'Practice', icon: Target, label: 'Practice', desc: 'Learn at your own pace', color: '#2563eb' },
  { id: 'Timed', icon: Clock, label: 'Timed', desc: 'Race against the clock', color: '#d97706' },
  { id: 'Flashcards', icon: Zap, label: 'Flashcards', desc: 'Quick review mode', color: '#7c3aed' },
]

const topics = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Literature', 'Computer Science', 'Geography']

export default function QuizPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [stage, setStage] = useState<Stage>('setup')
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [count, setCount] = useState(5)
  const [mode, setMode] = useState<Mode>('Practice')
  const [questions, setQuestions] = useState<Question[]>([])
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(30)
  const [loadStep, setLoadStep] = useState(0)
  const timerRef = useRef<any>(null)

  const loadSteps = ['Analyzing topic...', 'Generating questions...', 'Calibrating difficulty...', 'Preparing your quiz...']

  useEffect(() => {
    if (stage === 'loading') {
      let isMounted = true;
      const fetchQuiz = async () => {
        try {
          console.log(`[DEBUG] Starting quiz generation. Topic: ${topic}, Difficulty: ${difficulty}, Count: ${count}`);
          
          let step = 0;
          const interval = setInterval(() => {
            step++;
            if (isMounted) setLoadStep(Math.min(step, loadSteps.length - 1));
          }, 800);

          const prompt = `Generate a multiple-choice quiz about "${topic}". Difficulty level: ${difficulty}. Number of questions: ${count}. Return ONLY a JSON array of objects. Each object must have: "question" (string), "options" (array of 4 strings), "correct" (number: 0-based index of the correct option), "explanation" (string).`;
          console.log(`[DEBUG] API Request Prompt:\n${prompt}`);

          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
            },
            body: JSON.stringify({
              model: 'llama-3.1-8b-instant',
              messages: [{ role: 'user', content: prompt }],
              temperature: 0.7
            })
          });

          if (!response.ok) {
            throw new Error(`API error! status: ${response.status}`);
          }

          const data = await response.json();
          console.log(`[DEBUG] API Response:`, data);

          let content = data.choices[0].message.content.trim();
          if (content.startsWith('```json')) {
            content = content.replace(/```json/g, '').replace(/```/g, '').trim();
          }
          
          const generatedQuestions = JSON.parse(content);
          
          clearInterval(interval);
          if (isMounted) {
            setQuestions(generatedQuestions);
            setCurrent(0);
            setAnswers([]);
            setStage('quiz');
          }
        } catch (err) {
          console.error('[DEBUG] Quiz generation failed:', err);
          if (isMounted) {
            toast('error', 'Quiz Generation Failed', 'Could not generate questions. Please check your API key or try another topic.');
            setStage('setup');
          }
        }
      };

      fetchQuiz();
      return () => { isMounted = false; };
    }
  }, [stage, topic, difficulty, count, loadSteps.length, toast])

  useEffect(() => {
    if (stage === 'quiz' && mode === 'Timed' && !revealed) {
      setTimeLeft(30)
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current); handleAnswer(-1); return 0 }
          return t - 1
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [current, stage, revealed])

  function handleAnswer(idx: number) {
    clearInterval(timerRef.current)
    setSelected(idx)
    setRevealed(true)
    const newAnswers = [...answers, idx]
    setAnswers(newAnswers)
    if (idx === questions[current].correct) {
      toast('success', 'Correct! 🎉', questions[current].explanation)
    }
    setTimeout(() => {
      if (current + 1 >= questions.length) {
        const score = newAnswers.filter((a, i) => a === questions[i].correct).length
        if (score / questions.length >= 0.7) confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } })
        setStage('results')
      } else {
        setCurrent(c => c + 1)
        setSelected(null)
        setRevealed(false)
      }
    }, 1800)
  }

  const score = answers.filter((a, i) => a === questions[i]?.correct).length
  const pct = questions.length ? Math.round((score / questions.length) * 100) : 0

  if (stage === 'setup') return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px', fontFamily: 'Poppins, sans-serif' }}>
          AI Quiz <span className="gradient-text">Generator</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Configure your quiz and let AI create personalized questions</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Topic */}
        <GlassCard style={{ padding: 24, gridColumn: '1 / -1' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BrainCircuit size={16} color="#2563eb" /> Choose a Topic
          </div>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Quantum Physics, World War II, Calculus..."
            style={{
              width: '100%', padding: '12px 16px', borderRadius: 11,
              border: '2px solid var(--border)', background: 'var(--bg-card)',
              color: 'var(--text-primary)', fontSize: 15, outline: 'none',
              transition: 'border 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#2563eb'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {topics.map(t => (
              <motion.button key={t} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => setTopic(t)}
                style={{
                  padding: '5px 14px', borderRadius: 20, border: `1px solid ${topic === t ? '#2563eb' : 'var(--border)'}`,
                  background: topic === t ? 'rgba(37,99,235,0.1)' : 'var(--bg-card)',
                  color: topic === t ? '#2563eb' : 'var(--text-secondary)',
                  fontSize: 13, fontWeight: topic === t ? 600 : 400, cursor: 'pointer',
                }}>
                {t}
              </motion.button>
            ))}
          </div>
        </GlassCard>

        {/* Difficulty */}
        <GlassCard style={{ padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>⚡ Difficulty Level</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(Object.entries(difficultyConfig) as [Difficulty, any][]).map(([d, c]) => (
              <motion.button key={d} whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}
                onClick={() => setDifficulty(d)}
                style={{
                  padding: '12px 16px', borderRadius: 11, border: `2px solid ${difficulty === d ? c.color : 'var(--border)'}`,
                  background: difficulty === d ? c.bg : 'var(--bg-card)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
                }}>
                <span style={{ fontSize: 18 }}>{c.emoji}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: difficulty === d ? c.color : 'var(--text-primary)' }}>{c.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {d === 'easy' ? 'Great for beginners' : d === 'medium' ? 'Balanced challenge' : 'Expert level'}
                  </div>
                </div>
                {difficulty === d && <CheckCircle size={16} color={c.color} style={{ marginLeft: 'auto' }} />}
              </motion.button>
            ))}
          </div>
        </GlassCard>

        {/* Mode + Count */}
        <GlassCard style={{ padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>🎮 Quiz Mode</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
            {modeConfig.map(m => (
              <motion.button key={m.id} whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}
                onClick={() => setMode(m.id)}
                style={{
                  padding: '11px 14px', borderRadius: 10, border: `2px solid ${mode === m.id ? m.color : 'var(--border)'}`,
                  background: mode === m.id ? `rgba(${m.color === '#2563eb' ? '37,99,235' : m.color === '#d97706' ? '217,119,6' : '124,58,237'},0.1)` : 'var(--bg-card)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                }}>
                <m.icon size={16} color={mode === m.id ? m.color : 'var(--text-muted)'} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: mode === m.id ? m.color : 'var(--text-primary)' }}>{m.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.desc}</div>
                </div>
              </motion.button>
            ))}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>📝 Questions: <span style={{ color: '#2563eb' }}>{count}</span></div>
          <input type="range" min={3} max={20} value={count} onChange={e => setCount(+e.target.value)}
            style={{ width: '100%', accentColor: '#2563eb' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            <span>3</span><span>20</span>
          </div>
        </GlassCard>
      </div>

      <motion.button
        whileHover={topic.trim() ? { scale: 1.02, boxShadow: '0 12px 32px rgba(37,99,235,0.4)' } : {}}
        whileTap={topic.trim() ? { scale: 0.98 } : {}}
        onClick={() => { if (!topic.trim()) { toast('warning', 'Choose a topic first!'); return; } setStage('loading'); setLoadStep(0); }}
        className="btn-primary"
        style={{ 
          marginTop: 24, width: '100%', justifyContent: 'center', padding: '16px', fontSize: 16, borderRadius: 14,
          opacity: topic.trim() ? 1 : 0.5,
          cursor: topic.trim() ? 'pointer' : 'not-allowed'
        }}
      >
        <Sparkles size={18} /> Generate Quiz with AI
      </motion.button>
    </motion.div>
  )

  if (stage === 'loading') return (
    <div style={{ maxWidth: 500, margin: '60px auto', textAlign: 'center' }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}
      >
        <BrainCircuit size={36} color="white" />
      </motion.div>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>AI is crafting your quiz</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>Generating {count} personalized questions on <strong>{topic}</strong></p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loadSteps.map((step, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: loadStep > i ? 1 : 0.3, x: 0 }} transition={{ delay: i * 0.1 }}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            {loadStep > i
              ? <CheckCircle size={16} color="#059669" />
              : <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--border)', borderTopColor: '#2563eb' }} />}
            <span style={{ fontSize: 14, color: loadStep > i ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: loadStep > i ? 600 : 400 }}>{step}</span>
          </motion.div>
        ))}
      </div>
    </div>
  )

  if (stage === 'quiz' && questions.length > 0) {
    const q = questions[current]
    const progress = ((current) / questions.length) * 100
    return (
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        {/* Selected Topic Header */}
        <div style={{ marginBottom: 20, padding: '12px 20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, boxShadow: 'var(--shadow-sm)' }}>
          <BrainCircuit size={18} color="var(--primary-600)" />
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Topic:</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{topic}</span>
        </div>
        
        {/* Progress */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Question {current + 1} of {questions.length}</span>
          {mode === 'Timed' && (
            <motion.div animate={{ scale: timeLeft <= 5 ? [1, 1.1, 1] : 1 }} transition={{ repeat: timeLeft <= 5 ? Infinity : 0, duration: 0.5 }}
              style={{ fontSize: 14, fontWeight: 700, color: timeLeft <= 10 ? '#dc2626' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={16} />{timeLeft}s
            </motion.div>
          )}
          <span className={`badge badge-${difficulty === 'easy' ? 'green' : difficulty === 'medium' ? 'yellow' : 'red'}`}>{difficultyConfig[difficulty].label}</span>
        </div>
        <div style={{ height: 6, borderRadius: 10, background: 'var(--border-solid)', marginBottom: 24, overflow: 'hidden' }}>
          <motion.div animate={{ width: `${progress}%` }} style={{ height: '100%', borderRadius: 10, background: 'linear-gradient(90deg,#2563eb,#7c3aed)' }} />
        </div>
        <GlassCard style={{ padding: 28, marginBottom: 20 }}>
          <AnimatePresence mode="wait">
            <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary-600)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>Question {current + 1}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: 24 }}>{q.question}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {q.options.map((opt, i) => {
                  const isSelected = selected === i
                  const isCorrect = i === q.correct
                  const bgColor = revealed
                    ? isCorrect ? 'rgba(16,185,129,0.15)' : isSelected ? 'rgba(239,68,68,0.1)' : 'var(--bg-card)'
                    : isSelected ? 'rgba(37,99,235,0.1)' : 'var(--bg-card)'
                  const borderColor = revealed
                    ? isCorrect ? '#059669' : isSelected ? '#dc2626' : 'var(--border)'
                    : isSelected ? '#2563eb' : 'var(--border)'
                  return (
                    <motion.button key={i} whileHover={!revealed ? { x: 4 } : undefined} whileTap={!revealed ? { scale: 0.99 } : undefined}
                      onClick={() => !revealed && handleAnswer(i)}
                      style={{
                        padding: '14px 18px', borderRadius: 11, border: `2px solid ${borderColor}`,
                        background: bgColor, cursor: revealed ? 'default' : 'pointer',
                        display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
                        transition: 'all 0.2s',
                      }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                        background: revealed && isCorrect ? '#059669' : revealed && isSelected ? '#dc2626' : 'var(--border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: revealed ? 'white' : 'var(--text-muted)', fontSize: 12, fontWeight: 700,
                      }}>
                        {revealed && isCorrect ? <CheckCircle size={14} /> : revealed && isSelected ? <XCircle size={14} /> : String.fromCharCode(65 + i)}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', flex: 1 }}>{opt}</span>
                    </motion.button>
                  )
                })}
              </div>
              {revealed && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  style={{ marginTop: 16, padding: '12px 16px', borderRadius: 10, background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#2563eb' }}>💡 Explanation: </span>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{q.explanation}</span>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </GlassCard>
      </div>
    )
  }

  if (stage === 'results') return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center' }}>
      <GlassCard style={{ padding: 40 }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          style={{ width: 100, height: 100, borderRadius: '50%', background: pct >= 70 ? 'linear-gradient(135deg,#059669,#06b6d4)' : 'linear-gradient(135deg,#d97706,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 16px 40px rgba(37,99,235,0.3)' }}>
          <Trophy size={40} color="white" />
        </motion.div>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
          {pct >= 80 ? '🎉 Excellent!' : pct >= 60 ? '👍 Good Job!' : '📚 Keep Practicing!'}
        </h2>
        <div style={{ fontSize: 56, fontWeight: 900, background: pct >= 70 ? 'linear-gradient(135deg,#059669,#06b6d4)' : 'linear-gradient(135deg,#d97706,#ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>{pct}%</div>
        <div style={{ color: 'var(--text-muted)', marginTop: 8 }}>{score} out of {questions.length} correct</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, margin: '24px 0' }}>
          {[
            { label: 'Correct', value: score, color: '#059669', bg: 'rgba(16,185,129,0.1)' },
            { label: 'Wrong', value: questions.length - score, color: '#dc2626', bg: 'rgba(239,68,68,0.1)' },
            { label: 'Accuracy', value: `${pct}%`, color: '#2563eb', bg: 'rgba(37,99,235,0.1)' },
          ].map(s => (
            <div key={s.label} style={{ padding: '14px 8px', borderRadius: 12, background: s.bg, border: `1px solid ${s.color}20` }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div style={{ background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.15)', borderRadius: 12, padding: '16px', marginBottom: 24, textAlign: 'left' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#2563eb', marginBottom: 6 }}>🤖 AI Recommendation</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {pct >= 80 ? 'Outstanding! Try increasing the difficulty to Hard or explore advanced topics in this area.' : pct >= 60 ? 'Good progress! Review the questions you missed and try again to solidify your understanding.' : 'Focus on the fundamentals first. Consider switching to Easy mode and building up gradually.'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setStage('setup'); setAnswers([]); setSelected(null); setRevealed(false); }} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '12px' }}>
            <RotateCcw size={16} /> New Quiz
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setCurrent(0); setAnswers([]); setSelected(null); setRevealed(false); setStage('loading'); setLoadStep(0); }} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '12px' }}>
            <RotateCcw size={16} /> Retry Quiz
          </motion.button>
        </div>
      </GlassCard>
    </motion.div>
  )

  return null
}
