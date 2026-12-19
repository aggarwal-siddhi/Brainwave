import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { THEMES, loadTheme, saveTheme, type ThemeName } from '../utils/theme'
import ThemeSwitcher from '../components/ThemeSwitcher'

const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  delay: `${Math.random() * 5}s`,
  duration: `${6 + Math.random() * 8}s`,
  size: `${5 + Math.random() * 8}px`,
}))

export default function Home() {
  const navigate = useNavigate()
  const [hoverSolo, setHoverSolo] = useState(false)
  const [hoverFriend, setHoverFriend] = useState(false)
  const [themeName, setThemeName] = useState<ThemeName>(loadTheme())
  const t = THEMES[themeName]

  const pickTheme = (n: ThemeName) => { setThemeName(n); saveTheme(n) }

  return (
    <div style={{
      minHeight: '100vh',
      background: t.bg,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Segoe UI', sans-serif",
      color: t.text,
      textAlign: 'center',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
      transition: 'background 0.4s ease, color 0.4s ease',
    }}>

      <div style={{ position: 'absolute', top: '1.2rem', right: '1.5rem' }}>
        <ThemeSwitcher value={themeName} onPick={pickTheme} />
      </div>

      <div style={{
        position: 'absolute', top: '15%', left: '10%',
        width: '400px', height: '400px', borderRadius: '50%',
        background: `radial-gradient(circle, ${t.orb} 0%, transparent 70%)`,
        filter: 'blur(40px)', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', right: '5%',
        width: '350px', height: '350px', borderRadius: '50%',
        background: `radial-gradient(circle, ${t.orb} 0%, transparent 70%)`,
        filter: 'blur(40px)', pointerEvents: 'none',
      }} />

      {PARTICLES.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: p.left,
          bottom: '-20px',
          width: p.size,
          height: p.size,
          borderRadius: '50%',
          background: t.accent,
          opacity: 0.5,
          animation: `floatUp ${p.duration} ${p.delay} infinite linear`,
          pointerEvents: 'none',
        }} />
      ))}

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(1); opacity: 0.5; }
          100% { transform: translateY(-110vh) scale(0.3); opacity: 0; }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>

      <h1 style={{
        fontSize: '3.5rem',
        fontWeight: 900,
        margin: 0,
        padding: 0,
        letterSpacing: '-1px',
        lineHeight: 1.1,
        backgroundImage: `linear-gradient(90deg, ${t.accent}, ${t.text}, ${t.accent})`,
        backgroundSize: '200% auto',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        animation: 'shimmer 4s linear infinite',
      }}>
        Brainwave
      </h1>

      <p style={{
        fontSize: '1.15rem',
        color: t.muted,
        marginTop: '0.6rem',
        marginBottom: '3rem',
        letterSpacing: '0.5px',
      }}>
        Think of <span style={{ color: t.accent, fontWeight: 700 }}>anyone</span>. I'll read your mind.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', width: '100%', maxWidth: '340px' }}>
        <button
          onClick={() => navigate('/avatar')}
          onMouseEnter={() => setHoverSolo(true)}
          onMouseLeave={() => setHoverSolo(false)}
          style={{
            padding: '1.05rem 2rem',
            fontSize: '1.1rem',
            fontWeight: 700,
            background: t.primary,
            color: t.primaryText,
            border: 'none',
            borderRadius: '14px',
            cursor: 'pointer',
            transform: hoverSolo ? 'translateY(-2px)' : 'none',
            transition: 'all 0.2s ease',
            opacity: hoverSolo ? 0.92 : 1,
            boxShadow: hoverSolo ? `0 8px 24px ${t.orb}` : 'none',
          }}
        >
          Play Solo
        </button>

        <button
          onClick={() => alert('Friend mode coming soon!')}
          onMouseEnter={() => setHoverFriend(true)}
          onMouseLeave={() => setHoverFriend(false)}
          style={{
            padding: '1.05rem 2rem',
            fontSize: '1.1rem',
            fontWeight: 600,
            background: hoverFriend ? t.btnHover : t.btn,
            color: t.text,
            border: `1px solid ${t.border}`,
            borderRadius: '14px',
            cursor: 'pointer',
            transform: hoverFriend ? 'translateY(-2px)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          Challenge a Friend
        </button>
      </div>

      <p style={{ marginTop: '3rem', color: t.muted, opacity: 0.7, fontSize: '0.85rem', letterSpacing: '0.3px' }}>
        Real people · Fictional characters · Anything
      </p>
    </div>
  )
}
