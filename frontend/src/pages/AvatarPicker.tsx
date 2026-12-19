import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AVATARS } from '../utils/avatars'
import type { Avatar } from '../types/game'
import LiveAvatar from '../components/LiveAvatar'
import ThemeSwitcher from '../components/ThemeSwitcher'
import { THEMES, loadTheme, saveTheme, type ThemeName } from '../utils/theme'

export default function AvatarPicker() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState<Avatar | null>(null)
  const [hovered, setHovered] = useState<Avatar | null>(null)
  const [themeName, setThemeName] = useState<ThemeName>(loadTheme())
  const t = THEMES[themeName]

  const pickTheme = (n: ThemeName) => { setThemeName(n); saveTheme(n) }

  const handleStart = () => {
    if (!selected) return
    navigate('/game', { state: { avatar: selected } })
  }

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
      padding: '4.5rem 2rem 2rem',
      position: 'relative',
      overflow: 'hidden',
      transition: 'background 0.4s ease, color 0.4s ease',
    }}>

      <div style={{
        position: 'absolute', top: '15%', left: '5%',
        width: '320px', height: '320px', borderRadius: '50%',
        background: `radial-gradient(circle, ${t.orb} 0%, transparent 70%)`,
        filter: 'blur(40px)', pointerEvents: 'none',
      }} />

      <button
        onClick={() => navigate('/')}
        style={{
          position: 'absolute', top: '1.3rem', left: '1.5rem',
          background: 'transparent', border: 'none',
          color: t.muted, fontSize: '1rem', cursor: 'pointer',
        }}
      >
        ← Back
      </button>

      <div style={{ position: 'absolute', top: '1.2rem', right: '1.5rem' }}>
        <ThemeSwitcher value={themeName} onPick={pickTheme} />
      </div>

      <h2 style={{
        fontSize: '0.9rem', color: t.accent,
        letterSpacing: '3px', textTransform: 'uppercase',
        margin: '0 0 0.5rem', fontWeight: 600,
      }}>
        Step 1 of 2
      </h2>

      <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '0 0 0.5rem', textAlign: 'center' }}>
        Choose your guide
      </h1>

      <p style={{ color: t.muted, margin: '0 0 2rem', fontSize: '1rem', textAlign: 'center' }}>
        Who will read your mind today?
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        width: '100%',
        maxWidth: '820px',
        marginBottom: '1.8rem',
      }}>
        {AVATARS.map(avatar => {
          const isSelected = selected === avatar.id
          const isHovered = hovered === avatar.id

          return (
            <div
              key={avatar.id}
              onClick={() => setSelected(avatar.id)}
              onMouseEnter={() => setHovered(avatar.id)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: isSelected || isHovered ? t.btnHover : t.panel,
                border: `2px solid ${isSelected ? t.accent : t.border}`,
                borderRadius: '16px',
                padding: '1rem 0.6rem 0.9rem',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s ease',
                transform: isSelected ? 'translateY(-3px)' : 'none',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.4rem' }}>
                <LiveAvatar avatar={avatar.id} size={100} scene={isSelected ? 'won' : 'playing'} />
              </div>
              <div style={{
                fontWeight: 700,
                fontSize: '0.95rem',
                color: isSelected ? t.text : t.muted,
                transition: 'color 0.2s',
              }}>
                {avatar.name}
              </div>
            </div>
          )
        })}
      </div>

      {selected && (
        <p style={{
          color: t.muted,
          fontSize: '0.9rem',
          fontStyle: 'italic',
          margin: '0 0 1.4rem',
          textAlign: 'center',
          maxWidth: '400px',
        }}>
          "{AVATARS.find(a => a.id === selected)?.questionPrefix[0]}"
        </p>
      )}

      <button
        onClick={handleStart}
        disabled={!selected}
        style={{
          padding: '1rem 3rem',
          fontSize: '1.1rem',
          fontWeight: 700,
          background: selected ? t.primary : t.btn,
          color: selected ? t.primaryText : t.muted,
          border: selected ? 'none' : `1px solid ${t.border}`,
          borderRadius: '14px',
          cursor: selected ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s ease',
        }}
      >
        {selected ? "Let's play" : 'Pick a guide first'}
      </button>
    </div>
  )
}