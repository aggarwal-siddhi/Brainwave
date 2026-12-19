import { THEMES, type ThemeName } from '../utils/theme'

interface Props {
  value: ThemeName
  onPick: (n: ThemeName) => void
}

export default function ThemeSwitcher({ value, onPick }: Props) {
  const t = THEMES[value]
  return (
    <div style={{
      display: 'flex', gap: '0.4rem', alignItems: 'center',
      background: t.panel, border: `1px solid ${t.border}`, borderRadius: '20px', padding: '0.35rem 0.7rem',
    }}>
      {(Object.keys(THEMES) as ThemeName[]).map(n => (
        <button
          key={n}
          title={THEMES[n].label}
          onClick={() => onPick(n)}
          style={{
            width: 20, height: 20, borderRadius: '50%', cursor: 'pointer', padding: 0,
            background: `linear-gradient(135deg, ${THEMES[n].bg} 50%, ${THEMES[n].accent} 50%)`,
            border: value === n ? `2px solid ${t.text}` : `1px solid ${t.border}`,
          }}
        />
      ))}
    </div>
  )
}