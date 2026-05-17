import { motion } from 'framer-motion'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import { useAppStore } from '../../store/useAppStore'
import GradientBlobs from '../ui/GradientBlobs'
import ChatAssistant from '../ui/ChatAssistant'

export default function Layout() {
  const { sidebarOpen } = useAppStore()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)', position: 'relative' }}>
      <GradientBlobs />
      <Sidebar />
      <motion.div
        animate={{ marginLeft: sidebarOpen ? 260 : 76 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', position: 'relative', zIndex: 1 }}
      >
        <TopBar />
        <main style={{ flex: 1, padding: '28px', overflowY: 'auto', maxWidth: '100%' }}>
          <Outlet />
        </main>
      </motion.div>
      <ChatAssistant />
    </div>
  )
}
