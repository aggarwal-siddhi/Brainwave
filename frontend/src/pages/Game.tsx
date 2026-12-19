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
    padding: '0.8rem 2rem', fontSize: '1rem', fontWeight: 700, background: t.primary, color: t.primaryText,
    border: 'none', borderRadius: '12px', cursor: 'pointer',
  } as const
  const quietBtn = {
    padding: '0.8rem 2rem', fontSize: '1rem', fontWeight: 600, background: t.btn, color: t.text,
    border: `1px solid ${t.border}`, borderRadius: '12px', cursor: 'pointer',
  } as const
  const chip = {
    background: t.panel, border: `1px solid ${t.border}`, borderRadius: '20px', padding: '0.35rem 0.9rem',
    fontSize: '0.82rem', color: t.muted,
  } as const

  if (loading && state.status === 'idle') {
    return (
      <div style={{ minHeight: '100vh', background: t.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.text, fontFamily: 'Segoe UI, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <LiveAvatar avatar={avatar} size={170} />
          <p style={{ color: t.muted, marginTop: '1rem' }}>Warming up...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh', background: t.bg, color: t.text,
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '2.5rem',
      fontFamily: 'Segoe UI, sans-serif', padding: '4.5rem 2rem 2rem', position: 'relative', overflow: 'hidden',
      transition: 'background 0.4s ease, color 0.4s ease',
    }}>
      <div style={{ position: 'absolute', top: '8%', left: '4%', width: '320px', height: '320px', borderRadius: '50%', background: `radial-gradient(circle, ${t.orb} 0%, transparent 70%)`, filter: 'blur(40px)', pointerEvents: 'none' }} />

      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
@keyframes cardIn{0%{opacity:0;transform:scale(0.96);}100%{opacity:1;transform:scale(1);}}`}</style>

      <button onClick={() => navigate('/')} style={{ position: 'absolute', top: '1.3rem', left: '1.5rem', background: 'transparent', border: 'none', color: t.muted, fontSize: '1rem', cursor: 'pointer' }}>← Home</button>

      <div style={{ position: 'absolute', top: '1.2rem', right: '1.5rem', display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <ThemeSwitcher value={themeName} onPick={pickTheme} />
        <button onClick={toggleSound} style={{ ...chip, cursor: 'pointer' }}>Sound {soundOff ? 'off' : 'on'}</button>
        <div style={chip}>Question {state.questionCount + 1} / {MAX_Q}</div>
      </div>

      <div style={{ flex: '0 0 auto' }}>
        <LiveAvatar avatar={avatar} size={250} mood={mood} scene={scene} />
      </div>

      <div style={{ flex: '1 1 380px', maxWidth: '460px', minWidth: 0 }}>
        {state.status === 'playing' && (
          <div style={{ animation: 'fadeIn 0.35s ease' }}>
            <p style={{ color: t.accent, fontSize: '0.9rem', fontStyle: 'italic', margin: '0 0 0.5rem', minHeight: '1.3rem' }}>{prefix}</p>
            <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: '16px', padding: '1.4rem', marginBottom: '1.1rem' }}>
              <p style={{ fontSize: '1.3rem', fontWeight: 650, margin: 0, lineHeight: 1.4 }}>{state.currentQuestion}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
              {buttons.map(b => (
                <button
                  key={b.value}
                  disabled={loading}
                  onClick={() => handleAnswer(b.value)}
                  onMouseEnter={() => setHovered(b.value)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    padding: '0.7rem 1rem', fontSize: '1rem', fontWeight: 600, textAlign: 'left',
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button onClick={handleGiveUp} style={{ background: 'transparent', border: 'none', color: t.muted, fontSize: '0.85rem', cursor: 'pointer', textDecoration: 'underline' }}>
                Give up
              </button>
              {state.questionCount > 0 && (
                <button onClick={handleBack} disabled={loading} style={{ ...chip, cursor: 'pointer' }}>← Go back</button>
              )}
            </div>
          </div>
        )}

        {state.status === 'guessing' && !continuePrompt && (
          <div style={{ animation: 'cardIn 0.5s ease' }}>
            <p style={{ color: t.accent, fontStyle: 'italic', margin: '0 0 0.8rem' }}>{avatarConfig.guessPrefix[0]}</p>
            <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: '18px', padding: '1.8rem', marginBottom: '1.2rem', textAlign: 'center' }}>
              {state.guess && (
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(state.guess)}&size=200&background=${t.accent.replace('#', '')}&color=fff&bold=true&rounded=true&font-size=0.4`}
                  alt={state.guess}
                  style={{ width: '130px', height: '130px', borderRadius: '50%', border: `3px solid ${t.accent}`, marginBottom: '0.9rem' }}
                />
              )}
              <p style={{ fontSize: '1.9rem', fontWeight: 800, margin: 0 }}>{state.guess}</p>
              {state.guessDescription && (
                <p style={{ color: t.muted, fontSize: '0.92rem', margin: '0.6rem 0 0', lineHeight: 1.5 }}>{state.guessDescription}</p>
              )}
            </div>
            <p style={{ color: t.muted, margin: '0 0 0.8rem' }}>Am I right?</p>
            <div style={{ display: 'flex', gap: '0.8rem' }}>
              <button onClick={() => handleGuessResult(true)} disabled={loading} style={primaryBtn}>Yes</button>
              <button onClick={() => handleGuessResult(false)} disabled={loading} style={quietBtn}>No</button>
            </div>
          </div>
        )}

        {state.status === 'guessing' && continuePrompt && (
          <div style={{ animation: 'fadeIn 0.35s ease' }}>
            <p style={{ fontSize: '1.5rem', fontWeight: 750, margin: '0 0 0.4rem' }}>Not {state.guess}?</p>
            <p style={{ color: t.muted, margin: '0 0 1.4rem' }}>I have more questions. Shall we keep going?</p>
            <div style={{ display: 'flex', gap: '0.8rem' }}>
              <button onClick={() => handleContinue(true)} style={primaryBtn}>Continue</button>
              <button onClick={() => handleContinue(false)} style={quietBtn}>I win</button>
            </div>
          </div>
        )}

        {state.status === 'won' && (
          <div style={{ animation: 'fadeIn 0.35s ease' }}>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem' }}>Got it.</p>
            <p style={{ color: t.muted, margin: '0 0 0.5rem' }}>{avatarConfig.winMessage}</p>
            <p style={{ color: t.muted, fontSize: '0.9rem', margin: '0 0 1.4rem' }}>Solved in {state.questionCount} questions</p>
            <button onClick={() => navigate('/avatar')} style={primaryBtn}>Play again</button>
          </div>
        )}

        {(state.status === 'lost' || state.status === 'given_up') && (
          <div style={{ animation: 'fadeIn 0.35s ease' }}>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem' }}>
              {state.status === 'given_up' ? 'You gave up.' : 'You stumped me.'}
            </p>
            <p style={{ color: t.muted, margin: '0 0 1.4rem' }}>{avatarConfig.loseMessage}</p>
            {!learnDone ? (
              <div style={{ marginBottom: '1.4rem' }}>
                <p style={{ margin: '0 0 0.6rem' }}>Who were you thinking of? Teach me.</p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    value={learnName}
                    onChange={e => setLearnName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleLearn() }}
                    placeholder="Character name"
                    style={{ flex: 1, padding: '0.7rem 0.9rem', borderRadius: '10px', border: `1px solid ${t.border}`, background: t.panel, color: t.text, fontSize: '1rem' }}
                  />
                  <button onClick={handleLearn} style={{ ...primaryBtn, padding: '0.7rem 1.2rem' }}>Teach</button>
                </div>
              </div>
            ) : (
              <p style={{ color: t.yes, margin: '0 0 1.4rem' }}>Thank you. I will remember that one.</p>
            )}
            <button onClick={() => navigate('/avatar')} style={primaryBtn}>Play again</button>
          </div>
        )}
      </div>
    </div>
  )
}