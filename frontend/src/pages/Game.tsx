import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Avatar, GameState, NextAction } from '../types/game'
import { api } from '../utils/api'
import { getAvatar, getRandomPrefix } from '../utils/avatars'
import LiveAvatar, { type Mood, type Scene } from '../components/LiveAvatar'
import ThemeSwitcher from '../components/ThemeSwitcher'
import { sfx, isMuted, setMuted } from '../utils/sound'
import { THEMES, loadTheme, saveTheme, type ThemeName } from '../utils/theme'

const MAX_Q = 70

// background glow the wizard conjures when his mood changes
const WIZARD_TINT: Record<string, string> = {
  thinking: 'rgba(99,102,241,0.16)',
  worried: 'rgba(56,189,248,0.14)',
  confident: 'rgba(251,191,36,0.16)',
  confused: 'rgba(245,158,11,0.14)',
  angry: 'rgba(239,68,68,0.24)',
}

function useWidth() {
  const [w, setW] = useState(() => (typeof window === 'undefined' ? 1024 : window.innerWidth))
  useEffect(() => {
    const f = () => setW(window.innerWidth)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return w
}

export default function Game() {
  const location = useLocation()
  const navigate = useNavigate()
  const avatar = (location.state?.avatar ?? 'genie') as Avatar
  const avatarConfig = getAvatar(avatar)

  const [state, setState] = useState<GameState>({
    sessionId: null,
    avatar,
    currentQuestion: null,
    currentAttribute: null,
    questionCount: 0,
    status: 'idle',
    guess: null,
    guessImage: null,
    guessDescription: null,
  })
  const [loading, setLoading] = useState(false)
  const [prefix, setPrefix] = useState('')
  const [hovered, setHovered] = useState<string | null>(null)
  const [mood, setMood] = useState<Mood>('neutral')
  const [continuePrompt, setContinuePrompt] = useState(false)
  const [pending, setPending] = useState<{ next: NextAction; mood?: string } | null>(null)
  const [learnName, setLearnName] = useState('')
  const [learnDone, setLearnDone] = useState(false)
  const [soundOff, setSoundOff] = useState(isMuted())
  const [themeName, setThemeName] = useState<ThemeName>(loadTheme())
  const lastRaw = useRef<Mood>('neutral')
  const t = THEMES[themeName]
  const width = useWidth()
  const small = width < 720
  const avSize = small ? Math.max(110, Math.min(150, Math.round(width * 0.38))) : 230

  useEffect(() => { startGame() }, [])

  const startGame = async () => {
    setLoading(true)
    try {
      const res = await api.startGame(avatar)
      const next = res.next as NextAction
      if (next.type === 'question') {
        const { question, attribute } = next
        setPrefix(getRandomPrefix(avatarConfig.questionPrefix))
        setState(s => ({
          ...s,
          sessionId: res.session_id,
          currentQuestion: question,
          currentAttribute: attribute,
          status: 'playing',
          guessImage: null,
          guessDescription: null,
        }))
      }
    } finally {
      setLoading(false)
    }
  }

  // A mood only changes after the engine reports it twice in a row, so the face does not flicker.
  const smoothMood = (raw?: string) => {
    if (!raw) return
    const m = raw as Mood
    if (m === lastRaw.current) setMood(m)
    lastRaw.current = m
  }

  const applyNext = (next: NextAction, m?: string) => {
    smoothMood(m)
    setPrefix(getRandomPrefix(avatarConfig.questionPrefix))
    if (next.type === 'question') {
      const { question, attribute } = next
      setState(s => ({ ...s, currentQuestion: question, currentAttribute: attribute, status: 'playing' }))
    } else if (next.type === 'guess') {
      const character = next.character
      const image = (next as any).image ?? null
      const description = (next as any).description ?? null
      setTimeout(() => sfx.reveal(), 900)
      setState(s => ({ ...s, status: 'guessing', guess: character, guessImage: image, guessDescription: description }))
    } else {
      sfx.lose()
      setState(s => ({ ...s, status: 'lost' }))
    }
  }

  const handleAnswer = async (value: string) => {
    if (!state.sessionId || !state.currentAttribute || loading) return
    sfx.click()
    setLoading(true)
    try {
      const res = await api.answerQuestion(state.sessionId, state.currentAttribute, value)
      setState(s => ({ ...s, questionCount: s.questionCount + 1 }))
      applyNext(res.next as NextAction, (res as any).mood)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = async () => {
    if (!state.sessionId || loading || state.questionCount === 0) return
    sfx.click()
    setLoading(true)
    try {
      const res = await api.back(state.sessionId)
      setState(s => ({ ...s, questionCount: Math.max(0, s.questionCount - 1) }))
      applyNext(res.next as NextAction, (res as any).mood)
    } finally {
      setLoading(false)
    }
  }

  const handleGuessResult = async (correct: boolean) => {
    if (!state.sessionId || loading) return
    setLoading(true)
    try {
      if (correct) {
        await api.guessResult(state.sessionId, true)
        sfx.win()
        setState(s => ({ ...s, status: 'won' }))
      } else {
        const res = await api.reject(state.sessionId)
        setPending({ next: res.next as NextAction, mood: (res as any).mood })
        setContinuePrompt(true)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = async (yes: boolean) => {
    if (!state.sessionId) return
    setContinuePrompt(false)
    if (yes && pending) {
      applyNext(pending.next, pending.mood)
    } else {
      await api.guessResult(state.sessionId, false)
      sfx.clap()
      setTimeout(() => sfx.lose(), 1500)
      setState(s => ({ ...s, status: 'lost' }))
    }
    setPending(null)
  }

  const handleGiveUp = async () => {
    if (!state.sessionId) return
    await api.giveUp(state.sessionId)
    sfx.lose()
    setState(s => ({ ...s, status: 'given_up' }))
  }

  const handleLearn = async () => {
    if (!state.sessionId || !learnName.trim()) return
    await api.learn(state.sessionId, learnName.trim())
    setLearnDone(true)
  }

  const toggleSound = () => { setMuted(!soundOff); setSoundOff(!soundOff) }
  const pickTheme = (n: ThemeName) => { setThemeName(n); saveTheme(n) }

  const buttons = [
    { label: 'Yes', value: 'yes', edge: t.yes },
    { label: 'No', value: 'no', edge: t.no },
    { label: "Don't know", value: 'dont_know', edge: t.border },
    { label: 'Probably', value: 'probably', edge: t.border },
    { label: 'Probably not', value: 'probably_not', edge: t.border },
  ]

  const scene: Scene =
    state.status === 'won' ? 'won' :
    state.status === 'lost' || state.status === 'given_up' ? 'lost' :
    state.status === 'guessing' ? (continuePrompt ? 'continue' : 'guessing') :
    'playing'

  const primaryBtn = {
    padding: '0.8rem 1.6rem', minHeight: 48, fontSize: '1rem', fontWeight: 700, background: t.primary, color: t.primaryText,
    border: 'none', borderRadius: '12px', cursor: 'pointer',
  } as const
  const quietBtn = {
    padding: '0.8rem 1.6rem', minHeight: 48, fontSize: '1rem', fontWeight: 600, background: t.btn, color: t.text,
    border: `1px solid ${t.border}`, borderRadius: '12px', cursor: 'pointer',
  } as const
  const chip = {
    background: t.panel, border: `1px solid ${t.border}`, borderRadius: '20px', padding: '0.35rem 0.9rem',
    fontSize: '0.82rem', color: t.muted, whiteSpace: 'nowrap',
  } as const

  if (loading && state.status === 'idle') {
    return (
      <div style={{ minHeight: '100dvh', background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.text, fontFamily: 'Segoe UI, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <LiveAvatar avatar={avatar} size={avSize} />
          <p style={{ color: t.muted, marginTop: '1rem' }}>Warming up...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bw-page" style={{ background: t.bg, color: t.text }}>
      <style>{`
.bw-page{min-height:100vh;min-height:100dvh;box-sizing:border-box;display:flex;flex-direction:column;padding:1rem 1.25rem 2rem;position:relative;overflow-x:hidden;font-family:'Segoe UI',sans-serif;transition:background .4s ease,color .4s ease;}
.bw-top{display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap;position:relative;z-index:2;}
.bw-top-right{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;justify-content:flex-end;}
.bw-main{flex:1;display:flex;align-items:center;justify-content:center;gap:2.5rem;flex-wrap:wrap;position:relative;z-index:1;padding-top:.5rem;}
.bw-avatar{flex:0 0 auto;display:flex;justify-content:center;}
.bw-panel{flex:1 1 380px;max-width:460px;min-width:0;width:100%;}
.bw-panel *{overflow-wrap:anywhere;}
.bw-answers{display:flex;flex-direction:column;gap:.5rem;margin-bottom:1rem;}
.bw-row{display:flex;gap:.8rem;flex-wrap:wrap;}
.bw-learn{display:flex;gap:.5rem;flex-wrap:wrap;}
.bw-learn input{flex:1 1 160px;min-width:0;}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
@keyframes cardIn{0%{opacity:0;transform:scale(0.96);}100%{opacity:1;transform:scale(1);}}
@media (max-width:720px){
  .bw-page{padding:.75rem 1rem 1.5rem;}
  .bw-main{flex-direction:column;gap:.4rem;justify-content:flex-start;}
  .bw-panel{flex:0 0 auto;max-width:none;}
  .bw-answers{display:grid;grid-template-columns:1fr 1fr;}
  .bw-answers button:last-child{grid-column:1/-1;}
  .bw-q{font-size:1.12rem !important;}
}`}</style>

      {avatar === 'wizard' && Object.entries(WIZARD_TINT).map(([m, c]) => (
        <div key={m} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: mood === m ? 1 : 0, transition: 'opacity 1.2s ease', background: `radial-gradient(ellipse at 28% 45%, ${c} 0%, transparent 70%)` }} />
      ))}

      <div style={{ position: 'absolute', top: '8%', left: '4%', width: '320px', height: '320px', borderRadius: '50%', background: `radial-gradient(circle, ${t.orb} 0%, transparent 70%)`, filter: 'blur(40px)', pointerEvents: 'none' }} />

      <header className="bw-top">
        <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: t.muted, fontSize: '1rem', cursor: 'pointer', padding: '0.4rem 0' }}>← Home</button>
        <div className="bw-top-right">
          <ThemeSwitcher value={themeName} onPick={pickTheme} />
          <button onClick={toggleSound} style={{ ...chip, cursor: 'pointer' }}>Sound {soundOff ? 'off' : 'on'}</button>
          <div style={chip}>Q {state.questionCount + 1} / {MAX_Q}</div>
        </div>
      </header>

      <main className="bw-main">
        <div className="bw-avatar">
          <LiveAvatar avatar={avatar} size={avSize} mood={mood} scene={scene} />
        </div>

        <div className="bw-panel">
          {state.status === 'playing' && (
            <div style={{ animation: 'fadeIn 0.35s ease' }}>
              <p style={{ color: t.accent, fontSize: '0.9rem', fontStyle: 'italic', margin: '0 0 0.5rem', minHeight: '1.3rem' }}>{prefix}</p>
              <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: '16px', padding: '1.2rem', marginBottom: '1rem' }}>
                <p className="bw-q" style={{ fontSize: '1.3rem', fontWeight: 650, margin: 0, lineHeight: 1.4, color: t.text }}>{state.currentQuestion}</p>
              </div>
              <div className="bw-answers">
                {buttons.map(b => (
                  <button
                    key={b.value}
                    disabled={loading}
                    onClick={() => handleAnswer(b.value)}
                    onMouseEnter={() => setHovered(b.value)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      padding: '0.7rem 1rem', minHeight: 48, fontSize: '1rem', fontWeight: 600, textAlign: 'left',
                      background: hovered === b.value ? t.btnHover : t.btn, color: t.text,
                      border: `1px solid ${t.border}`, borderLeft: `4px solid ${b.edge}`, borderRadius: '10px',
                      cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1,
                      transition: 'background 0.15s ease',
                    }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <button onClick={handleGiveUp} style={{ background: 'transparent', border: 'none', color: t.muted, fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline', padding: '0.6rem 0' }}>
                  Give up
                </button>
                {state.questionCount > 0 && (
                  <button onClick={handleBack} disabled={loading} style={{ ...chip, cursor: 'pointer', minHeight: 40 }}>← Go back</button>
                )}
              </div>
            </div>
          )}

          {state.status === 'guessing' && !continuePrompt && (
            <div style={{ animation: 'cardIn 0.5s ease' }}>
              <p style={{ color: t.accent, fontStyle: 'italic', margin: '0 0 0.8rem' }}>{avatarConfig.guessPrefix[0]}</p>
              <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: '18px', padding: '1.4rem', marginBottom: '1.1rem', textAlign: 'center' }}>
                {state.guess && (
                  <img
                    src={state.guessImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(state.guess)}&size=200&background=${t.accent.replace('#', '')}&color=fff&bold=true&rounded=true&font-size=0.4`}
                    alt={state.guess}
                    style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '50%', border: `3px solid ${t.accent}`, marginBottom: '0.9rem' }}
                  />
                )}
                <p style={{ fontSize: '1.7rem', fontWeight: 800, margin: 0, color: t.text }}>{state.guess}</p>
                {state.guessDescription && (
                  <p style={{ color: t.muted, fontSize: '0.92rem', margin: '0.6rem 0 0', lineHeight: 1.5 }}>{state.guessDescription}</p>
                )}
              </div>
              <p style={{ color: t.muted, margin: '0 0 0.8rem' }}>Am I right?</p>
              <div className="bw-row">
                <button onClick={() => handleGuessResult(true)} disabled={loading} style={{ ...primaryBtn, flex: '1 1 120px' }}>Yes</button>
                <button onClick={() => handleGuessResult(false)} disabled={loading} style={{ ...quietBtn, flex: '1 1 120px' }}>No</button>
              </div>
            </div>
          )}

          {state.status === 'guessing' && continuePrompt && (
            <div style={{ animation: 'fadeIn 0.35s ease' }}>
              <p style={{ fontSize: '1.5rem', fontWeight: 750, margin: '0 0 0.4rem', color: t.text }}>Not {state.guess}?</p>
              <p style={{ color: t.muted, margin: '0 0 1.2rem' }}>I have more questions. Shall we keep going?</p>
              <div className="bw-row">
                <button onClick={() => handleContinue(true)} style={{ ...primaryBtn, flex: '1 1 120px' }}>Continue</button>
                <button onClick={() => handleContinue(false)} style={{ ...quietBtn, flex: '1 1 120px' }}>I win</button>
              </div>
            </div>
          )}

          {state.status === 'won' && (
            <div style={{ animation: 'fadeIn 0.35s ease' }}>
              <p style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem', color: t.text }}>Got it.</p>
              <p style={{ color: t.muted, margin: '0 0 0.5rem' }}>{avatarConfig.winMessage}</p>
              <p style={{ color: t.muted, fontSize: '0.9rem', margin: '0 0 1.4rem' }}>Solved in {state.questionCount} questions</p>
              <button onClick={() => navigate('/avatar')} style={primaryBtn}>Play again</button>
            </div>
          )}

          {(state.status === 'lost' || state.status === 'given_up') && (
            <div style={{ animation: 'fadeIn 0.35s ease' }}>
              <p style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem', color: t.text }}>
                {state.status === 'given_up' ? 'You gave up.' : 'You stumped me.'}
              </p>
              <p style={{ color: t.muted, margin: '0 0 1.2rem' }}>{avatarConfig.loseMessage}</p>
              {!learnDone ? (
                <div style={{ marginBottom: '1.2rem' }}>
                  <p style={{ margin: '0 0 0.6rem', color: t.text }}>Who were you thinking of? Teach me.</p>
                  <div className="bw-learn">
                    <input
                      value={learnName}
                      onChange={e => setLearnName(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleLearn() }}
                      placeholder="Character name"
                      style={{ padding: '0.7rem 0.9rem', minHeight: 48, boxSizing: 'border-box', borderRadius: '10px', border: `1px solid ${t.border}`, background: t.panel, color: t.text, fontSize: '1rem' }}
                    />
                    <button onClick={handleLearn} style={{ ...primaryBtn, padding: '0.7rem 1.2rem' }}>Teach</button>
                  </div>
                </div>
              ) : (
                <p style={{ color: t.yes, margin: '0 0 1.2rem' }}>Thank you. I will remember that one.</p>
              )}
              <button onClick={() => navigate('/avatar')} style={primaryBtn}>Play again</button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}