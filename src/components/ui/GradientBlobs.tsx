export default function GradientBlobs() {
  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <div style={{
        position: 'absolute', top: '-10%', left: '-5%',
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)',
        animation: 'blobMove 10s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', top: '30%', right: '-8%',
        width: 450, height: 450, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)',
        animation: 'blobMove 14s ease-in-out infinite reverse',
      }} />
      <div style={{
        position: 'absolute', bottom: '-5%', left: '25%',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)',
        animation: 'blobMove 12s ease-in-out infinite 2s',
      }} />
    </div>
  )
}
