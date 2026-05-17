import { motion, AnimatePresence } from 'framer-motion'
import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, BrainCircuit, CalendarCheck, BarChart3, User, Zap, ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useAuth } from '../../hooks/useAuth'

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', gradient: 'linear-gradient(135deg,#2563eb,#0891b2)' },
  { to: '/quiz', icon: BrainCircuit, label: 'AI Quiz', gradient: 'linear-gradient(135deg,#7c3aed,#2563eb)' },
  { to: '/planner', icon: CalendarCheck, label: 'Study Planner', gradient: 'linear-gradient(135deg,#059669,#06b6d4)' },
  { to: '/progress', icon: BarChart3, label: 'Progress', gradient: 'linear-gradient(135deg,#d97706,#ef4444)' },
  { to: '/profile', icon: User, label: 'Profile', gradient: 'linear-gradient(135deg,#7c3aed,#ec4899)' },
]

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useAppStore()
  const { user, signOut } = useAuth()
  const location = useLocation()

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 260 : 76 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: 'fixed', top: 0, left: 0, height: '100vh',
        background: 'var(--bg-sidebar)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        zIndex: 100, overflow: 'hidden',
        boxShadow: '4px 0 24px rgba(0,0,0,0.06)',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '18px 14px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '1px solid var(--border)',
        minHeight: 68, gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
          <motion.div
            whileHover={{ scale: 1.05 }}
            style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              background: 'linear-gradient(135deg,#2563eb,#7c3aed)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(37,99,235,0.4)',
            }}
          >
            <Zap size={18} color="white" fill="white" />
          </motion.div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
              >
                <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px', fontFamily: 'Poppins, sans-serif' }}>
                  Fluix <span style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: -2, fontWeight: 500 }}>Learning Platform</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 8, cursor: 'pointer',
            color: 'var(--text-muted)', width: 28, height: 28,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}
        >
          {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </motion.button>
      </div>

      {/* Navigation */}
      <nav style={{ padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
        {nav.map(({ to, icon: Icon, label, gradient }) => {
          const active = location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to}
              style={{ textDecoration: 'none' }}
            >
              <motion.div
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: sidebarOpen ? '11px 12px' : '11px',
                  borderRadius: 11,
                  background: active ? 'rgba(37,99,235,0.1)' : 'transparent',
                  color: active ? 'var(--primary-600)' : 'var(--text-secondary)',
                  fontWeight: active ? 600 : 400,
                  position: 'relative', overflow: 'hidden',
                  justifyContent: sidebarOpen ? 'flex-start' : 'center',
                  transition: 'background 0.2s, color 0.2s',
                }}
              >
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    style={{
                      position: 'absolute', inset: 0,
                      background: 'rgba(37,99,235,0.08)',
                      borderRadius: 11,
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <div style={{
                  width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                  background: active ? gradient : 'var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.2s',
                  boxShadow: active ? '0 4px 12px rgba(37,99,235,0.25)' : 'none',
                }}>
                  <Icon size={16} color={active ? 'white' : 'var(--text-muted)'} />
                </div>
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', position: 'relative' }}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </NavLink>
          )
        })}
      </nav>

      {/* User section */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              padding: '14px 12px', borderTop: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 10,
            }}
          >
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg,#7c3aed,#2563eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: 'white',
            }}>
              {user?.full_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.full_name || 'Student'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={signOut}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6 }}
              title="Sign out"
            >
              <LogOut size={15} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}
