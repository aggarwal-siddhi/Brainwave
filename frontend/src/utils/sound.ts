// Quiet, optional sounds. Off by default; the player turns them on.
let enabled = false
try { enabled = localStorage.getItem('bw_sound') === '1' } catch { /* ignore */ }
let ctx: AudioContext | null = null

function ac(): AudioContext | null {
  if (!enabled) return null
  try {
    if (!ctx) {
      const C = (window as any).AudioContext || (window as any).webkitAudioContext
      ctx = new C()
    }
    if (ctx && ctx.state === 'suspended') ctx.resume()
    return ctx
  } catch { return null }
}

function tone(freq: number, start: number, dur: number, vol: number) {
  const c = ac(); if (!c) return
  const t = c.currentTime + start
  const o = c.createOscillator(); const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(c.destination)
  o.start(t); o.stop(t + dur + 0.05)
}

function pat(start: number, vol: number) {
  const c = ac(); if (!c) return
  const t = c.currentTime + start
  const len = Math.floor(c.sampleRate * 0.07)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = c.createBufferSource(); src.buffer = buf
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500
  const g = c.createGain(); g.gain.value = vol
  src.connect(f); f.connect(g); g.connect(c.destination)
  src.start(t)
}

export const sfx = {
  click: () => tone(480, 0, 0.09, 0.025),
  reveal: () => { tone(523, 0, 0.7, 0.04); tone(784, 0.12, 0.8, 0.035) },
  win: () => { tone(523, 0, 0.6, 0.04); tone(659, 0.15, 0.6, 0.04); tone(784, 0.3, 0.9, 0.04) },
  clap: () => { for (let i = 0; i < 4; i++) pat(i * 0.32, 0.09) },
  lose: () => { tone(392, 0, 0.7, 0.035); tone(330, 0.35, 1.0, 0.035) },
}

export const isMuted = () => !enabled
export function setMuted(m: boolean) {
  enabled = !m
  try { localStorage.setItem('bw_sound', enabled ? '1' : '0') } catch { /* ignore */ }
}
