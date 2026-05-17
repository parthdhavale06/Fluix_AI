import { motion } from 'framer-motion'
import React from 'react'

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ElementType
  gradient: string
  delay?: number
  trend?: number
  suffix?: string
}

export default function StatCard({ label, value, icon: Icon, gradient, delay = 0, trend, suffix = '' }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.34, 1.56, 0.64, 1] }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="glass-card p-5 flex items-center gap-4 cursor-default"
      style={{ padding: '20px' }}
    >
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: gradient,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 8px 20px ${gradient.includes('2563eb') ? 'rgba(37,99,235,0.3)' : gradient.includes('10b981') ? 'rgba(16,185,129,0.3)' : gradient.includes('f59e0b') ? 'rgba(245,158,11,0.3)' : 'rgba(239,68,68,0.3)'}`
      }}>
        <Icon size={22} color="white" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px', lineHeight: 1.1 }}>
          {value}{suffix}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3, fontWeight: 500 }}>{label}</div>
      </div>
      {trend !== undefined && (
        <div style={{
          fontSize: 12, fontWeight: 700, padding: '3px 8px', borderRadius: 8,
          background: trend >= 0 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
          color: trend >= 0 ? '#059669' : '#dc2626',
        }}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </div>
      )}
    </motion.div>
  )
}
