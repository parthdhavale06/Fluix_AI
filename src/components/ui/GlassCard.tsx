import { motion } from 'framer-motion'
import React from 'react'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  hover?: boolean
  delay?: number
  onClick?: () => void
}

export default function GlassCard({ children, className = '', style, hover = true, delay = 0, onClick }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
      whileHover={hover ? { y: -3, boxShadow: 'var(--shadow-lg)' } : undefined}
      className={`glass-card ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </motion.div>
  )
}
