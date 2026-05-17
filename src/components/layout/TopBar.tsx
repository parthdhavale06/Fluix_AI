import { motion, AnimatePresence } from 'framer-motion'
import { Search, Bell, Moon, Sun, User, Settings, LogOut, BookOpen } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useAuth } from '../../hooks/useAuth'
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

export default function TopBar() {
  const { darkMode, toggleDarkMode } = useAppStore()
  const { user, signOut } = useAuth()
  const [search, setSearch] = useState('')
  const [focused, setFocused] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
        setShowProfileMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? '☀️ Good morning' : hour < 17 ? '🌤️ Good afternoon' : '🌙 Good evening'
  const firstName = user?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'var(--bg-sidebar)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
        padding: '12px 24px',
        display: 'flex', alignItems: 'center', gap: 16,
        minHeight: 68,
        boxShadow: '0 1px 16px rgba(0,0,0,0.05)',
      }}
    >
      {/* Greeting */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {greeting}, <span style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{firstName}!</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Ready to learn something new today?</div>
      </div>

      {/* Search */}
      <motion.div
        animate={{ width: focused ? 280 : 220 }}
        transition={{ duration: 0.25 }}
        style={{
          position: 'relative', flexShrink: 0,
          display: 'flex', alignItems: 'center',
        }}
      >
        <Search size={15} style={{ position: 'absolute', left: 12, color: focused ? 'var(--primary-600)' : 'var(--text-muted)', transition: 'color 0.2s' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search topics, quizzes…"
          style={{
            width: '100%', paddingLeft: 36, paddingRight: 14, paddingTop: 9, paddingBottom: 9,
            borderRadius: 10, border: focused ? '1px solid var(--primary-600)' : '1px solid var(--border)',
            background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 13,
            outline: 'none', transition: 'border 0.2s',
            boxShadow: focused ? '0 0 0 3px rgba(37,99,235,0.12)' : 'none',
          }}
        />
      </motion.div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} ref={dropdownRef}>
        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowNotifications(!showNotifications); setShowProfileMenu(false); }}
            style={{ position: 'relative', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
          >
            <Bell size={16} />
            <span style={{
              position: 'absolute', top: 7, right: 7, width: 8, height: 8,
              borderRadius: '50%', background: '#ef4444',
              border: '2px solid var(--bg-sidebar)',
            }} />
          </motion.button>
          
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                style={{ position: 'absolute', top: '100%', right: 0, marginTop: 12, width: 320, background: 'var(--bg-card-solid)', border: '1px solid var(--border)', borderRadius: 16, boxShadow: 'var(--shadow-lg)', padding: 16, zIndex: 100 }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>Notifications</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ padding: 12, borderRadius: 8, background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.15)', fontSize: 13, color: 'var(--text-secondary)' }}>
                    <strong>System</strong>: Welcome to Fluix AI! Try generating your first quiz.
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dark mode */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleDarkMode}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: darkMode ? '#fbbf24' : 'var(--text-secondary)', transition: 'color 0.2s' }}
        >
          <motion.div
            key={darkMode ? 'moon' : 'sun'}
            initial={{ rotate: -90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </motion.div>
        </motion.button>

        {/* Profile */}
        <div style={{ position: 'relative' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); }}
            style={{
              width: 38, height: 38, borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg,#7c3aed,#2563eb)',
              border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: 'white',
              boxShadow: '0 4px 12px rgba(124,58,237,0.35)',
            }}
          >
            {user?.full_name?.[0]?.toUpperCase() || <User size={16} color="white" />}
          </motion.button>

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                style={{ position: 'absolute', top: '100%', right: 0, marginTop: 12, width: 220, background: 'var(--bg-card-solid)', border: '1px solid var(--border)', borderRadius: 16, boxShadow: 'var(--shadow-lg)', padding: 8, zIndex: 100, display: 'flex', flexDirection: 'column', gap: 4 }}
              >
                <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.full_name || 'Student'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email || 'student@fluix.ai'}</div>
                </div>
                <button onClick={() => { setShowProfileMenu(false); navigate('/profile'); }} className="btn-ghost" style={{ justifyContent: 'flex-start', border: 'none', padding: '8px 12px' }}>
                  <User size={14} /> Profile
                </button>
                <button onClick={() => { setShowProfileMenu(false); navigate('/quiz'); }} className="btn-ghost" style={{ justifyContent: 'flex-start', border: 'none', padding: '8px 12px' }}>
                  <BookOpen size={14} /> My Quizzes
                </button>
                <button className="btn-ghost" style={{ justifyContent: 'flex-start', border: 'none', padding: '8px 12px' }}>
                  <Settings size={14} /> Settings
                </button>
                <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                <button onClick={() => { setShowProfileMenu(false); signOut(); }} className="btn-ghost" style={{ justifyContent: 'flex-start', border: 'none', padding: '8px 12px', color: '#ef4444' }}>
                  <LogOut size={14} /> Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  )
}
