import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

export type Act = 'idle' | 'prep' | 'reveal' | 'win' | 'fail' | 'lost' | 'confused' | 'angry'
type Pt = [number, number]

export interface ActPose {
  l: Pt
  r: Pt
  out?: boolean
  wobble: 'rub' | 'sway' | 'shake' | 'clap' | 'scratch' | 'none'
}

/* ------------------------------------------------------------------ */
/* what the avatar is doing, from the game scene + the engine's mood   */
/* ------------------------------------------------------------------ */
export function actFor(scene: string, mood: string): Act {
  if (scene === 'won') return 'win'
  if (scene === 'continue') return 'fail'
  if (scene === 'lost') return 'lost'
  if (scene === 'guessing') return 'reveal'
  if (mood === 'confident') return 'prep'
  if (mood === 'confused') return 'confused'
  if (mood === 'angry') return 'angry'
  return 'idle'
}

/* true a moment after a wrong guess: the avatar has recovered and is puzzled */
export function useLate(avatar: string, act: Act): boolean {
  const [late, setLate] = useState(false)
  useEffect(() => {
    setLate(false)
    if (act !== 'fail') return
    const id = setTimeout(() => setLate(true), avatar === 'jester' ? 2300 : 1500)
    return () => clearTimeout(id)
  }, [avatar, act])
  return late && act === 'fail'
}

/* counts up every time the engine's mood changes (the wizard flicks his wand) */
export function useFlick(mood: string): number {
  const [n, setN] = useState(0)
  const prev = useRef(mood)
  useEffect(() => {
    if (prev.current !== mood) {
      prev.current = mood
      setN(x => x + 1)
    }
  }, [mood])
  return n
}

/* hand targets in screen space (the right hand is mirrored by LiveAvatar) */
export const ACT_POSES: Record<string, ActPose> = {
  orb:     { l: [86, 176],  r: [114, 176], wobble: 'sway' },
  spell:   { l: [30, 110],  r: [170, 110], wobble: 'sway' },
  magnify: { l: [62, 200],  r: [148, 98],  wobble: 'none' },
  show:    { l: [54, 88],   r: [150, 100], wobble: 'none' },
  lookout: { l: [64, 76],   r: [112, 176], wobble: 'none' },
  oops:    { l: [52, 176],  r: [148, 176], wobble: 'none' },
  flail:   { l: [46, 100],  r: [154, 100], wobble: 'shake' },
  juggle:  { l: [56, 186],  r: [144, 186], wobble: 'none' },
}

const LOOK: Record<string, { face: string; pose: string }> = {
  'genie:prep':       { face: 'confident', pose: 'orb' },
  'genie:reveal':     { face: 'proud',     pose: 'orb' },
  'genie:fail':       { face: 'worried',   pose: 'oops' },
  'wizard:prep':      { face: 'confident', pose: 'spell' },
  'wizard:reveal':    { face: 'proud',     pose: 'spell' },
  'wizard:fail':      { face: 'worried',   pose: 'oops' },
  'detective:prep':   { face: 'thinking',  pose: 'magnify' },
  'detective:reveal': { face: 'confident', pose: 'magnify' },
  'detective:win':    { face: 'excited',   pose: 'show' },
  'detective:fail':   { face: 'worried',   pose: 'oops' },
  'jester:prep':      { face: 'confident', pose: 'juggle' },
  'jester:reveal':    { face: 'happy',     pose: 'juggle' },
  'jester:fail':      { face: 'worried',   pose: 'flail' },
  'pirate:prep':      { face: 'confident', pose: 'lookout' },
  'pirate:reveal':    { face: 'happy',     pose: 'lookout' },
  'pirate:fail':      { face: 'worried',   pose: 'oops' },
}

export function lookFor(avatar: string, act: Act, late: boolean) {
  if (late) return { face: 'confused', pose: 'scratch' }
  return LOOK[`${avatar}:${act}`]
}

/* the jester's arms are drawn by the juggler while he juggles */
export function armsHidden(avatar: string, act: Act): boolean {
  return avatar === 'jester' && (act === 'prep' || act === 'reveal')
}

export function bodyClass(avatar: string, act: Act): string {
  if (avatar === 'jester') {
    if (act === 'prep' || act === 'reveal') return 'la-ride'
    if (act === 'fail') return 'la-fall'
    if (act === 'win') return 'la-bow'
  }
  if (avatar === 'genie' && act === 'win') return 'la-spin'
  if ((avatar === 'genie' || avatar === 'wizard') && act === 'fail') return 'la-jolt'
  if (avatar === 'pirate' && act === 'fail') return 'la-lurch'
  return 'la-bob'
}

export function hatGone(avatar: string, act: Act): boolean {
  return avatar === 'wizard' && act === 'fail'
}

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */
function useClock(): number {
  const [t, setT] = useState(0)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const tick = (n: number) => {
      setT(n - t0)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return t
}

/* two-bone IK: returns the joint (elbow / knee) and the reachable end point */
function twoBone(sx: number, sy: number, tx: number, ty: number, a: number, b: number, score: (x: number, y: number) => number) {
  const dx = tx - sx
  const dy = ty - sy
  const raw = Math.hypot(dx, dy) || 1
  const d = Math.min(Math.max(raw, Math.abs(a - b) + 0.5), a + b - 0.5)
  const k = d / raw
  const ex = sx + dx * k
  const ey = sy + dy * k
  const along = (a * a - b * b + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, a * a - along * along))
  const ux = (ex - sx) / d
  const uy = (ey - sy) / d
  const mx = sx + ux * along
  const my = sy + uy * along
  const c1 = { x: mx - uy * h, y: my + ux * h }
  const c2 = { x: mx + uy * h, y: my - ux * h }
  const j = score(c1.x, c1.y) >= score(c2.x, c2.y) ? c1 : c2
  return { jx: j.x, jy: j.y, ex, ey }
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p
const ease = (p: number) => p * p * (3 - 2 * p)

function keyframe(kf: number[][], t: number): Pt {
  if (t <= kf[0][0]) return [kf[0][1], kf[0][2]]
  for (let i = 1; i < kf.length; i++) {
    if (t <= kf[i][0]) {
      const p = ease((t - kf[i - 1][0]) / (kf[i][0] - kf[i - 1][0]))
      return [lerp(kf[i - 1][1], kf[i][1], p), lerp(kf[i - 1][2], kf[i][2], p)]
    }
  }
  const l = kf[kf.length - 1]
  return [l[1], l[2]]
}

const CSS = `
@keyframes laRide{0%,100%{transform:translateX(-9px) rotate(-3deg);}50%{transform:translateX(9px) rotate(3deg);}}
@keyframes laFall{0%{transform:translate(0,0) rotate(0deg);}12%{transform:translate(0,-4px) rotate(6deg);}30%{transform:translate(-14px,10px) rotate(-26deg);}50%{transform:translate(-26px,52px) rotate(-52deg);}68%{transform:translate(-12px,92px) rotate(-14deg);}78%{transform:translate(-12px,82px) rotate(-9deg);}90%{transform:translate(-12px,92px) rotate(-6deg);}100%{transform:translate(-12px,90px) rotate(-5deg);}}
@keyframes laBow{0%,100%{transform:translateY(0) scaleY(1);}35%,65%{transform:translateY(16px) scaleY(0.93);}}
@keyframes laSpin{0%,15%{transform:scaleX(1);}50%{transform:scaleX(-1);}85%,100%{transform:scaleX(1);}}
@keyframes laJolt{0%{transform:translate(0,0) rotate(0);}12%{transform:translate(-10px,0) rotate(-3deg);}26%{transform:translate(8px,0) rotate(2.5deg);}42%{transform:translate(-5px,0) rotate(-1.5deg);}60%{transform:translate(3px,0) rotate(1deg);}100%{transform:translate(0,0) rotate(0);}}
@keyframes laLurch{0%{transform:rotate(0);}20%{transform:rotate(9deg);}45%{transform:rotate(-7deg);}70%{transform:rotate(4deg);}100%{transform:rotate(0);}}
.la-ride{animation:laRide 2.2s ease-in-out infinite;transform-origin:100px 372px;}
.la-fall{animation:laFall 1.8s cubic-bezier(.3,.1,.5,1) forwards;transform-origin:100px 272px;}
.la-bow{animation:laBow 2.4s ease-in-out infinite;transform-origin:100px 262px;}
.la-spin{animation:laSpin 1.8s ease-in-out infinite;transform-origin:100px 200px;}
.la-jolt{animation:laJolt 0.9s ease-out forwards;transform-origin:100px 262px;}
.la-lurch{animation:laLurch 1.6s ease-in-out forwards;transform-origin:100px 262px;}

@keyframes jwRoll{0%{transform:translateX(0) rotate(0deg);}100%{transform:translateX(130px) rotate(900deg);}}
@keyframes jwTip{0%{transform:rotate(0deg);}100%{transform:rotate(-85deg);}}
@keyframes jbDropX{to{transform:translateX(var(--dx));}}
@keyframes jbDropY{0%{transform:translateY(0);animation-timing-function:ease-in;}40%{transform:translateY(179px);animation-timing-function:ease-out;}58%{transform:translateY(142px);animation-timing-function:ease-in;}72%{transform:translateY(179px);animation-timing-function:ease-out;}86%{transform:translateY(164px);animation-timing-function:ease-in;}100%{transform:translateY(179px);}}
@keyframes jdDust{0%{opacity:0;transform:translate(0,0) scale(.3);}15%{opacity:.6;}100%{opacity:0;transform:translate(var(--dx),-16px) scale(2.2);}}
@keyframes jfOrbit{to{transform:rotate(360deg);}}
@keyframes jfShow{to{opacity:1;}}
@keyframes fxFall{from{transform:translate(0,0) rotate(0deg);}to{transform:translate(var(--tx),var(--ty)) rotate(var(--r));}}
@keyframes dtDrop{0%{transform:translate(0,0) rotate(0deg);animation-timing-function:ease-in;}68%{transform:translate(10px,262px) rotate(160deg);animation-timing-function:ease-out;}82%{transform:translate(12px,242px) rotate(190deg);animation-timing-function:ease-in;}100%{transform:translate(14px,262px) rotate(210deg);}}
@keyframes glint{0%,60%,100%{opacity:0;transform:scale(.3);}75%{opacity:1;transform:scale(1);}}
@keyframes coinRain{0%{transform:translateY(-20px);opacity:0;}8%{opacity:1;}100%{transform:translateY(370px);opacity:1;}}
@keyframes coinFlip{0%,100%{transform:scaleX(1);}50%{transform:scaleX(0.2);}}
@keyframes confetti{0%{transform:translateY(-20px) rotate(0deg);opacity:0;}8%{opacity:1;}100%{transform:translateY(370px) rotate(540deg);opacity:1;}}
@keyframes orbPulse{0%,100%{transform:scale(0.9);}50%{transform:scale(1.12);}}
@keyframes orbFizz{0%{transform:scale(1);opacity:1;}100%{transform:scale(0);opacity:0;}}
@keyframes gnSmoke{0%{opacity:.7;transform:translate(0,0) scale(.5);}100%{opacity:0;transform:translate(var(--dx),-54px) scale(2.1);}}
@keyframes burst{0%{transform:scale(.2);opacity:1;}70%{opacity:1;}100%{transform:scale(1.5);opacity:0;}}
@keyframes wzPulse{0%,100%{transform:scale(0.95);}50%{transform:scale(1.05);}}
@keyframes wzRays{to{transform:rotate(360deg);}}
@keyframes wzRise{0%{opacity:0;transform:translateY(0) scale(.5);}20%{opacity:1;}100%{opacity:0;transform:translateY(-70px) scale(1);}}
@keyframes wzFlash{0%{opacity:.95;transform:scale(.2);}100%{opacity:0;transform:scale(2.6);}}
@keyframes wzHat{0%{opacity:1;transform:translate(0,0) rotate(0deg);}70%{opacity:1;}100%{opacity:0;transform:translate(80px,-110px) rotate(540deg);}}
.jw-roll{animation:jwRoll 1.8s cubic-bezier(.2,.6,.3,1) forwards;}
.jw-tip{animation:jwTip 0.9s ease-in forwards;}
.jb-dx{animation:jbDropX 1.6s ease-out forwards;}
.jb-dy{animation:jbDropY 1.6s linear forwards;}
.jd-dust{opacity:0;animation:jdDust 1.1s ease-out forwards;transform-box:fill-box;transform-origin:center;}
.jf-star{opacity:0;animation:jfOrbit 1.6s linear infinite,jfShow .2s 1.4s forwards;}
.fx-fall{animation:fxFall 1.1s ease-in forwards;}
.dt-drop{animation:dtDrop 1.3s linear forwards;}
.dt-glint{animation:glint 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}
.pi-coin{animation:coinRain 2.4s linear infinite;}
.pi-flip{animation:coinFlip .5s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}
.je-conf{animation:confetti 2.6s linear infinite;}
.gn-pulse{animation:orbPulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}
.gn-fizz{animation:orbFizz .8s ease-in forwards;transform-box:fill-box;transform-origin:center;}
.gn-smoke{opacity:0;animation:gnSmoke 1.6s ease-out forwards;transform-box:fill-box;transform-origin:center;}
.gn-burst{animation:burst 1.7s ease-out infinite;transform-box:fill-box;transform-origin:center;}
.wz-pulse{animation:wzPulse 2s ease-in-out infinite;}
.wz-rays{animation:wzRays 9s linear infinite;}
.wz-rise{animation:wzRise 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center;}
.wz-flash{animation:wzFlash .7s ease-out forwards;transform-box:fill-box;transform-origin:center;}
.wz-hat{animation:wzHat 1.3s ease-out forwards;transform-origin:100px 40px;}
@keyframes wandFlick{0%{transform:rotate(0deg);}25%{transform:rotate(-58deg);}55%{transform:rotate(22deg);}100%{transform:rotate(0deg);}}
@keyframes wandSpark{0%{opacity:1;transform:translate(0,0) scale(1);}100%{opacity:0;transform:translate(var(--sx),var(--sy)) scale(.3);}}
@keyframes wandRed{0%{opacity:.8;transform:scale(.3);}100%{opacity:0;transform:scale(2.4);}}
@keyframes wandGlow{0%,100%{opacity:.45;}50%{opacity:.9;}}
.wd-flick{animation:wandFlick .6s ease-out;transform-origin:0 0;}
.wd-spark{opacity:0;animation:wandSpark .9s ease-out forwards;}
.wd-red{animation:wandRed 1s ease-out infinite;transform-box:fill-box;transform-origin:center;}
.wd-glow{animation:wandGlow .5s ease-in-out infinite;}
`

const BALLS = ['#ef4444', '#facc15', '#38bdf8']
const YEL = '#eab308'
const RED = '#b4232c'

/* ------------------------------------------------------------------ */
/* hair                                                                  */
/* ------------------------------------------------------------------ */
export function HairBack({ avatar }: { avatar: string }) {
  switch (avatar) {
    case 'wizard':
      return (
        <g>
          <path d="M64 70 Q44 120 52 200 Q58 220 76 210 L124 210 Q142 220 148 200 Q156 120 136 70 Z" fill="#f3f4f6" stroke="#d1d5db" strokeWidth={1.5} />
          <path d="M60 112 Q56 160 62 202 M71 100 Q66 152 73 208 M140 112 Q144 160 138 202 M129 100 Q134 152 127 208" stroke="#d1d5db" strokeWidth={1.4} fill="none" />
        </g>
      )
    case 'pirate':
      return <path d="M64 72 Q46 120 58 180 Q74 194 92 176 L108 176 Q126 194 142 180 Q154 120 136 72 Z" fill="#2b1b12" />
    case 'genie':
      return <path d="M64 70 Q52 104 66 134 L134 134 Q148 104 136 70 Z" fill="#1f1a17" />
    case 'detective':
      return <path d="M66 76 Q60 104 76 120 L124 120 Q140 104 134 76 Z" fill="#4a3424" />
    case 'jester':
      return <path d="M64 72 Q50 100 64 126 L136 126 Q150 100 136 72 Z" fill="#c2410c" />
    default:
      return null
  }
}

export function HairFront({ avatar }: { avatar: string }) {
  switch (avatar) {
    case 'detective':
      return (
        <g fill="#4a3424">
          <path d="M66 82 Q60 52 100 48 Q140 52 134 82 Q128 64 100 61 Q72 64 66 82 Z" />
          <rect x={65} y={82} width={5} height={16} rx={2} />
          <rect x={130} y={82} width={5} height={16} rx={2} />
        </g>
      )
    case 'jester':
      return (
        <g fill="#c2410c">
          {[[63, 76, 6], [59, 87, 6.5], [63, 98, 5.5], [137, 76, 6], [141, 87, 6.5], [137, 98, 5.5]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      )
    case 'pirate':
      return (
        <g fill="#2b1b12">
          <path d="M65 76 Q58 106 66 134 L75 129 Q70 104 72 80 Z" />
          <path d="M135 76 Q142 106 134 134 L125 129 Q130 104 128 80 Z" />
        </g>
      )
    case 'genie':
      return (
        <g fill="#1f1a17">
          <rect x={65} y={80} width={5} height={18} rx={2} />
          <rect x={130} y={80} width={5} height={18} rx={2} />
        </g>
      )
    default:
      return null
  }
}

/* ------------------------------------------------------------------ */
/* legs                                                                  */
/* ------------------------------------------------------------------ */
function Pelvis() {
  return (
    <g>
      <rect x={68} y={250} width={32} height={40} rx={12} fill={YEL} />
      <rect x={100} y={250} width={32} height={40} rx={12} fill={RED} />
    </g>
  )
}

function Shoe({ x, y, side }: { x: number; y: number; side: number }) {
  return (
    <g>
      <path d={`M${x - side * 8} ${y - 5} Q${x + side * 4} ${y - 8} ${x + side * 16} ${y - 1} Q${x + side * 22} ${y - 6} ${x + side * 19} ${y - 12} Q${x + side * 26} ${y - 2} ${x + side * 14} ${y + 5} L${x - side * 8} ${y + 5} Z`} fill="#7c1d24" stroke="#4a0f14" strokeWidth={1} />
      <circle cx={x + side * 19} cy={y - 12} r={3} fill="#f2c14e" stroke="#a16207" strokeWidth={1} />
    </g>
  )
}

function JLeg({ hx, hy, fx, fy, side, color, score }: { hx: number; hy: number; fx: number; fy: number; side: number; color: string; score?: (x: number, y: number) => number }) {
  const { jx, jy, ex, ey } = twoBone(hx, hy, fx, fy, 44, 44, score ?? ((x, y) => side * x - y * 0.15))
  return (
    <g>
      <polyline points={`${hx},${hy} ${jx},${jy} ${ex},${ey}`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <Shoe x={ex} y={ey + 2} side={side} />
    </g>
  )
}

function Wheel({ angle }: { angle: number }) {
  return (
    <g transform={`rotate(${angle} 100 334)`}>
      <circle cx={100} cy={334} r={38} fill="none" stroke="#2b2b2b" strokeWidth={6} />
      {[0, 45, 90, 135].map(a => (
        <line key={a} x1={100} y1={298} x2={100} y2={370} stroke="#9ca3af" strokeWidth={1.6} transform={`rotate(${a} 100 334)`} />
      ))}
      <circle cx={100} cy={298} r={3.4} fill="#ef4444" />
      <circle cx={100} cy={334} r={5} fill={YEL} />
    </g>
  )
}

function Frame() {
  return (
    <g>
      <line x1={100} y1={334} x2={100} y2={278} stroke="#6b7280" strokeWidth={4} strokeLinecap="round" />
      <rect x={86} y={272} width={28} height={9} rx={4} fill="#3a2a1c" />
    </g>
  )
}

/* jester riding: wheel, pedals and legs all driven by one clock */
function UniRig() {
  const t = useClock()
  const ang = (t / 1500) * 360
  const r = (ang * Math.PI) / 180
  const p1 = { x: 100 + 14 * Math.cos(r), y: 334 + 14 * Math.sin(r) }
  const p2 = { x: 100 - 14 * Math.cos(r), y: 334 - 14 * Math.sin(r) }
  return (
    <g>
      <ellipse cx={100} cy={375} rx={44} ry={4} fill="rgba(0,0,0,0.2)" />
      <g className="la-ride">
        <Wheel angle={ang} />
        <Frame />
        <line x1={100} y1={334} x2={p1.x} y2={p1.y} stroke="#6b7280" strokeWidth={4} strokeLinecap="round" />
        <line x1={100} y1={334} x2={p2.x} y2={p2.y} stroke="#6b7280" strokeWidth={4} strokeLinecap="round" />
        <Pelvis />
        <JLeg hx={86} hy={276} fx={p1.x} fy={p1.y} side={-1} color={YEL} />
        <JLeg hx={114} hy={276} fx={p2.x} fy={p2.y} side={1} color={RED} />
      </g>
    </g>
  )
}

const KF_L = [[0, 92, 338], [0.25, 62, 304], [0.6, 48, 254], [0.95, 40, 290], [1.22, 36, 284], [1.5, 34, 284]]
const KF_R = [[0, 108, 330], [0.25, 150, 308], [0.6, 154, 266], [0.95, 160, 284], [1.22, 164, 284], [1.5, 166, 284]]
const fallScore = (side: number) => (x: number, y: number) => side * x - y * 0.5

/* legs that kick up and then splay out on the ground; moves together with the la-fall body */
function FallLegs() {
  const t = useClock() / 1000
  const [lx, ly] = keyframe(KF_L, t)
  const [rx, ry] = keyframe(KF_R, t)
  return (
    <g>
      <Pelvis />
      <JLeg hx={86} hy={276} fx={lx} fy={ly} side={-1} color={YEL} score={fallScore(-1)} />
      <JLeg hx={114} hy={276} fx={rx} fy={ry} side={1} color={RED} score={fallScore(1)} />
    </g>
  )
}

function StandLegs({ avatar }: { avatar: string }) {
  const shadow = <ellipse cx={100} cy={374} rx={56} ry={5} fill="rgba(0,0,0,0.2)" />
  if (avatar === 'wizard') {
    return (
      <g>
        {shadow}
        <ellipse cx={80} cy={372} rx={14} ry={6} fill="#2f1858" />
        <ellipse cx={120} cy={372} rx={14} ry={6} fill="#2f1858" />
        <path d="M50 238 L150 238 L168 366 Q100 380 32 366 Z" fill="#4c2a85" />
        <path d="M76 250 L66 370 M124 250 L134 370" stroke="#3b1f6e" strokeWidth={2} fill="none" />
        <path d="M32 366 Q100 380 168 366" stroke="#f2c14e" strokeWidth={4} fill="none" />
        <path d="M100 250 L100 376" stroke="#f2c14e" strokeWidth={4} />
      </g>
    )
  }
  if (avatar === 'pirate') {
    return (
      <g>
        {shadow}
        <rect x={68} y={246} width={64} height={44} rx={12} fill="#3d3550" />
        <rect x={74} y={270} width={24} height={60} rx={8} fill="#3d3550" />
        <rect x={102} y={270} width={24} height={60} rx={8} fill="#3d3550" />
        <rect x={70} y={320} width={28} height={44} rx={6} fill="#5a3b24" />
        <rect x={102} y={320} width={28} height={44} rx={6} fill="#5a3b24" />
        <rect x={65} y={314} width={36} height={14} rx={4} fill="#7a5230" />
        <rect x={99} y={314} width={36} height={14} rx={4} fill="#7a5230" />
        <rect x={79} y={317} width={8} height={8} rx={1.5} fill="#d4a24c" />
        <rect x={113} y={317} width={8} height={8} rx={1.5} fill="#d4a24c" />
        <ellipse cx={80} cy={367} rx={21} ry={7} fill="#4a2f1c" />
        <ellipse cx={120} cy={367} rx={21} ry={7} fill="#4a2f1c" />
      </g>
    )
  }
  if (avatar === 'jester') {
    return (
      <g>
        {shadow}
        <Pelvis />
        <rect x={74} y={270} width={24} height={92} rx={9} fill={YEL} />
        <rect x={102} y={270} width={24} height={92} rx={9} fill={RED} />
        <Shoe x={80} y={366} side={-1} />
        <Shoe x={120} y={366} side={1} />
      </g>
    )
  }
  if (avatar === 'genie') return null
  return (
    <g>
      {shadow}
      <rect x={68} y={246} width={64} height={44} rx={12} fill="#4b3d2b" />
      <rect x={74} y={270} width={24} height={92} rx={9} fill="#4b3d2b" />
      <rect x={102} y={270} width={24} height={92} rx={9} fill="#4b3d2b" />
      <ellipse cx={78} cy={366} rx={18} ry={8} fill="#2b2118" />
      <ellipse cx={122} cy={366} rx={18} ry={8} fill="#2b2118" />
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* behind the body                                                       */
/* ------------------------------------------------------------------ */
interface P {
  avatar: string
  act: Act
  late?: boolean
  mood?: string
  hand?: Pt
  flick?: number
}

export function ActsBack({ avatar, act }: P) {
  const aura = avatar === 'wizard' && (act === 'prep' || act === 'reveal' || act === 'win')
  const scale = act === 'reveal' ? 1.3 : act === 'prep' ? 0.9 : 1
  const riding = avatar === 'jester' && (act === 'prep' || act === 'reveal')
  const falling = avatar === 'jester' && act === 'fail'
  const balls: { x: number; dx: string; c: string }[] = [
    { x: 56, dx: '-60px', c: BALLS[0] },
    { x: 100, dx: '20px', c: BALLS[1] },
    { x: 144, dx: '70px', c: BALLS[2] },
  ]
  return (
    <g style={{ pointerEvents: 'none' }}>
      <style>{CSS}</style>

      {aura && (
        <g style={{ transform: `scale(${scale})`, transformOrigin: '100px 150px', transition: 'transform 1.2s ease' }}>
          <defs>
            <radialGradient id="wz-aura-g">
              <stop offset="0" stopColor="#fff7c2" stopOpacity={0.95} />
              <stop offset="0.45" stopColor="#c4b5fd" stopOpacity={0.55} />
              <stop offset="1" stopColor="#7c3aed" stopOpacity={0} />
            </radialGradient>
          </defs>
          <g className="wz-pulse" style={{ transformOrigin: '100px 150px' }}>
            <circle cx={100} cy={150} r={84} fill="url(#wz-aura-g)" />
            <g className="wz-rays" style={{ transformOrigin: '100px 150px' }}>
              {Array.from({ length: 10 }, (_, i) => (
                <path key={i} d="M100 150 L95 56 L105 56 Z" fill="#fde68a" opacity={0.32} transform={`rotate(${i * 36} 100 150)`} />
              ))}
            </g>
          </g>
        </g>
      )}

      {riding && <UniRig />}

      {falling && (
        <g>
          <ellipse cx={100} cy={375} rx={48} ry={4} fill="rgba(0,0,0,0.2)" />
          <g className="la-fall">
            <FallLegs />
          </g>
          <g className="jw-tip" style={{ transformOrigin: '100px 334px' }}>
            <Frame />
          </g>
          <g className="jw-roll" style={{ transformOrigin: '100px 334px' }}>
            <Wheel angle={0} />
          </g>
          {balls.map((b, i) => (
            <g key={i} transform={`translate(${b.x} 186)`}>
              <g className="jb-dx" style={{ '--dx': b.dx, animationDelay: `${0.15 + i * 0.1}s` } as CSSProperties}>
                <g className="jb-dy" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
                  <circle r={8.5} fill={b.c} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
                </g>
              </g>
            </g>
          ))}
          {[-34, 0, 34].map((dx, i) => (
            <circle key={dx} className="jd-dust" cx={100 + dx * 0.8} cy={366} r={11} fill="#d6cdbd" style={{ '--dx': `${dx}px`, animationDelay: `${1.15 + i * 0.05}s` } as CSSProperties} />
          ))}
        </g>
      )}

      {!riding && !falling && <StandLegs avatar={avatar} />}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* juggling                                                              */
/* ------------------------------------------------------------------ */
const BEAT = 0.34 // seconds per throw
const XL = 56
const XR = 144
const YB = 190
const SHL = { x: 66, y: 146 }
const SHR = { x: 134, y: 146 }

function Juggler() {
  const t = useClock() / 1000
  const beats = t / BEAT
  const psiL = Math.PI * beats
  const psiR = Math.PI * (beats - 1)
  const hl = { x: XL - 6 * Math.sin(psiL), y: YB - 7 * Math.cos(psiL) }
  const hr = { x: XR + 6 * Math.sin(psiR), y: YB - 7 * Math.cos(psiR) }
  const eL = twoBone(SHL.x, SHL.y, hl.x, hl.y, 36, 32, (x, y) => y * 0.5 - x)
  const eR = twoBone(SHR.x, SHR.y, hr.x, hr.y, 36, 32, (x, y) => y * 0.5 + x)
  const arm = (s: { x: number; y: number }, e: { jx: number; jy: number; ex: number; ey: number }) => (
    <g>
      <line x1={s.x} y1={s.y} x2={e.jx} y2={e.jy} stroke="#c9343d" strokeWidth={15} strokeLinecap="round" />
      <line x1={e.jx} y1={e.jy} x2={e.ex} y2={e.ey} stroke="#c9343d" strokeWidth={13} strokeLinecap="round" />
      <circle cx={e.ex} cy={e.ey} r={8} fill="#f3d2b6" stroke="rgba(0,0,0,0.18)" strokeWidth={1} />
    </g>
  )
  const start = { x: XL, y: YB - 7 }
  const end = { x: XR, y: YB - 7 }
  return (
    <g>
      {arm(SHL, eL)}
      {arm(SHR, eR)}
      {BALLS.map((c, i) => {
        const phase = (((beats + i * 2) % 6) + 6) % 6
        const fwd = phase < 3
        const p = (fwd ? phase : phase - 3) / 3
        const a = fwd ? start : end
        const b = fwd ? end : start
        const x = lerp(a.x, b.x, p)
        const y = lerp(a.y, b.y, p) - 64 * 4 * p * (1 - p)
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={8.5} fill={c} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
            <circle cx={x - 2.4} cy={y - 2.8} r={2.2} fill="#fff" opacity={0.7} />
          </g>
        )
      })}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* props held in front of the body                                       */
/* ------------------------------------------------------------------ */
function Glass({ cx, cy, hx, hy, eye }: { cx: number; cy: number; hx: number; hy: number; eye?: boolean }) {
  const dx = hx - cx
  const dy = hy - cy
  const len = Math.hypot(dx, dy) || 1
  const sx = cx + (dx / len) * 15
  const sy = cy + (dy / len) * 15
  return (
    <g>
      <line x1={sx} y1={sy} x2={hx + (dx / len) * 6} y2={hy + (dy / len) * 6} stroke="#5a4630" strokeWidth={5.5} strokeLinecap="round" />
      {eye && (
        <g>
          <ellipse cx={cx} cy={cy} rx={11} ry={13} fill="#fff" stroke="rgba(0,0,0,0.3)" strokeWidth={1} />
          <circle cx={cx} cy={cy + 1} r={5.6} fill="#2a1d14" />
          <circle cx={cx + 1.8} cy={cy - 1.2} r={1.7} fill="#fff" />
        </g>
      )}
      <circle cx={cx} cy={cy} r={15} fill="rgba(186,230,253,0.28)" stroke="#b08d57" strokeWidth={3.5} />
      <path d={`M${cx - 9} ${cy - 5} Q${cx - 6} ${cy - 10} ${cx} ${cy - 11}`} stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  )
}

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const q = r * 0.3
  return <path d={`M${x} ${y - r} L${x + q} ${y - q} L${x + r} ${y} L${x + q} ${y + q} L${x} ${y + r} L${x - q} ${y + q} L${x - r} ${y} L${x - q} ${y - q} Z`} fill={fill} />
}

const MOOD_SPARK: Record<string, string> = {
  neutral: '#c4b5fd', thinking: '#a5b4fc', confident: '#fde68a', worried: '#7dd3fc', confused: '#fbbf24', angry: '#ef4444',
}

function Wand({ hand, mood, act, flick }: { hand: Pt; mood: string; act: Act; flick: number }) {
  const angry = mood === 'angry' && act !== 'win' && act !== 'fail'
  const deg = angry ? -62 : act === 'prep' || act === 'reveal' ? -78 : act === 'win' ? -88 : act === 'fail' ? 28 : -40
  const spark = MOOD_SPARK[mood] ?? '#c4b5fd'
  const tipX = 50
  return (
    <g style={{ transform: `translate(${hand[0]}px, ${hand[1]}px) rotate(${deg}deg)`, transition: 'transform 0.6s ease', transformOrigin: '0px 0px' }}>
      <g key={flick} className={flick ? 'wd-flick' : ''}>
        <line x1={-9} y1={0} x2={tipX} y2={0} stroke="#6b4423" strokeWidth={3.6} strokeLinecap="round" />
        <line x1={-9} y1={0} x2={10} y2={0} stroke="#2e1d10" strokeWidth={5.4} strokeLinecap="round" />
        <circle cx={tipX} cy={0} r={3.2} fill={angry ? '#ef4444' : spark} />
        <circle cx={tipX} cy={0} r={9} fill={angry ? '#ef4444' : spark} className="wd-glow" />
        {angry && [0, 0.33, 0.66].map(d => (
          <circle key={d} className="wd-red" cx={tipX} cy={0} r={12} fill="none" stroke="#ef4444" strokeWidth={3} style={{ animationDelay: `${d}s` }} />
        ))}
        {flick > 0 && Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2
          return (
            <g key={i} className="wd-spark" style={{ '--sx': `${Math.cos(a) * 30}px`, '--sy': `${Math.sin(a) * 30}px`, animationDelay: '0.12s' } as CSSProperties}>
              <circle cx={tipX} cy={0} r={2.6} fill={spark} />
            </g>
          )
        })}
      </g>
      <circle cx={0} cy={0} r={7.5} fill="#efccae" stroke="rgba(0,0,0,0.18)" strokeWidth={1} />
    </g>
  )
}

export function ActsFront({ avatar, act, late, mood = 'neutral', hand = [103, 184], flick = 0 }: P) {
  const holding = act === 'prep' || act === 'reveal'

  return (
    <g style={{ pointerEvents: 'none' }}>
      {/* ---------- genie ---------- */}
      {avatar === 'genie' && holding && (
        <g style={{ transform: `scale(${act === 'reveal' ? 1.5 : 1})`, transformOrigin: '100px 160px', transition: 'transform 1.2s ease' }}>
          <defs>
            <radialGradient id="gn-orb-g">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.5" stopColor="#bae6fd" />
              <stop offset="1" stopColor="#38bdf8" stopOpacity={0.2} />
            </radialGradient>
          </defs>
          <g className="gn-pulse">
            <circle cx={100} cy={160} r={22} fill="#7dd3fc" opacity={0.3} />
            <circle cx={100} cy={160} r={13} fill="url(#gn-orb-g)" />
          </g>
          <Star x={78} y={140} r={4} fill="#fde68a" />
          <Star x={124} y={146} r={3} fill="#fde68a" />
        </g>
      )}
      {avatar === 'genie' && act === 'fail' && (
        <g>
          <g className="gn-fizz">
            <circle cx={100} cy={160} r={13} fill="#bae6fd" />
          </g>
          {[-16, -6, 4, 14, 22].map((dx, i) => (
            <circle key={i} className="gn-smoke" cx={96 + i * 2} cy={166} r={9} fill="#9ca3af" style={{ '--dx': `${dx}px`, animationDelay: `${i * 0.14}s` } as CSSProperties} />
          ))}
        </g>
      )}
      {avatar === 'genie' && act === 'win' && (
        <g>
          {[[38, 44, '#f472b6'], [162, 54, '#facc15'], [100, 8, '#38bdf8']].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g className="gn-burst" style={{ animationDelay: `${i * 0.5}s` }}>
                {Array.from({ length: 8 }, (_, k) => (
                  <line key={k} x1={0} y1={-8} x2={0} y2={-20} stroke={c as string} strokeWidth={3} strokeLinecap="round" transform={`rotate(${k * 45})`} />
                ))}
              </g>
            </g>
          ))}
        </g>
      )}

      {/* ---------- wizard ---------- */}
      {avatar === 'wizard' && <Wand hand={hand} mood={mood} act={act} flick={flick} />}
      {avatar === 'wizard' && act === 'win' && (
        <g>
          {[[48, 130], [152, 140], [70, 170], [134, 176], [100, 120]].map(([x, y], i) => (
            <g key={i} className="wz-rise" style={{ animationDelay: `${i * 0.45}s` }}>
              <Star x={x} y={y} r={5} fill="#fde68a" />
            </g>
          ))}
        </g>
      )}
      {avatar === 'wizard' && act === 'fail' && (
        <g>
          <circle className="wz-flash" cx={100} cy={132} r={30} fill="#fff7c2" />
          <circle className="wz-flash" cx={100} cy={132} r={30} fill="none" stroke="#a78bfa" strokeWidth={4} style={{ animationDelay: '0.12s' }} />
          <g className="wz-hat">
            <path d="M62 66 Q100 56 138 66 L116 20 Q112 8 124 2 Q108 6 104 14 Z" fill="#3b1f6e" />
            <ellipse cx={100} cy={66} rx={48} ry={9} fill="#2f1858" />
            <circle cx={96} cy={44} r={2.6} fill="#f2c14e" />
            <circle cx={112} cy={30} r={2} fill="#f2c14e" />
            <circle cx={88} cy={58} r={2} fill="#f2c14e" />
          </g>
        </g>
      )}

      {/* ---------- detective ---------- */}
      {avatar === 'detective' && holding && <Glass cx={112} cy={80} hx={148} hy={98} eye />}
      {avatar === 'detective' && act === 'win' && (
        <g>
          <Glass cx={160} cy={76} hx={150} hy={100} />
          <g className="dt-glint">
            <Star x={166} y={68} r={8} fill="#fff" />
          </g>
        </g>
      )}
      {avatar === 'detective' && act === 'fail' && (
        <g className="dt-drop" style={{ transformOrigin: '130px 90px' }}>
          <Glass cx={112} cy={80} hx={148} hy={98} />
        </g>
      )}

      {/* ---------- jester ---------- */}
      {avatar === 'jester' && holding && <Juggler />}
      {avatar === 'jester' && act === 'win' && (
        <g>
          {BALLS.map((c, i) => (
            <circle key={i} cx={[48, 60, 54][i]} cy={[74, 74, 62][i]} r={8} fill={c} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} className="je-conf" x={14 + i * 15} y={0} width={6} height={9} rx={1.5}
              fill={['#ef4444', '#facc15', '#38bdf8', '#22c55e'][i % 4]} style={{ animationDelay: `${(i * 0.21) % 2.4}s` }} />
          ))}
        </g>
      )}
      {avatar === 'jester' && act === 'fail' && !late && (
        <g className="jf-star" style={{ transformOrigin: '100px 34px' }}>
          {[0, 120, 240].map(a => (
            <g key={a} transform={`rotate(${a} 100 34)`}>
              <Star x={100} y={-8} r={7} fill="#facc15" />
            </g>
          ))}
        </g>
      )}
            {/* ---------- pirate ---------- */}
      {avatar === 'pirate' && holding && (
        <g>
          <line x1={92} y1={84} x2={74} y2={76} stroke="#7a5a2a" strokeWidth={7} strokeLinecap="round" />
          <line x1={74} y1={76} x2={52} y2={66} stroke="#b8862f" strokeWidth={10} strokeLinecap="round" />
          <line x1={52} y1={66} x2={36} y2={59} stroke="#d4a24c" strokeWidth={13} strokeLinecap="round" />
          <line x1={74} y1={70} x2={74} y2={82} stroke="#6b4a1c" strokeWidth={2} />
          <line x1={52} y1={59} x2={52} y2={73} stroke="#6b4a1c" strokeWidth={2} />
          <ellipse cx={34} cy={58.4} rx={3} ry={6.4} fill="#bae6fd" opacity={0.7} />
        </g>
      )}
      {avatar === 'pirate' && act === 'fail' && (
        <g>
          <g className="fx-fall" style={{ '--tx': '14px', '--ty': '280px', '--r': '40deg', transformOrigin: '76px 77px' } as CSSProperties}>
            <line x1={92} y1={84} x2={74} y2={76} stroke="#7a5a2a" strokeWidth={7} strokeLinecap="round" />
            <line x1={74} y1={76} x2={60} y2={69} stroke="#b8862f" strokeWidth={10} strokeLinecap="round" />
          </g>
          <g className="fx-fall" style={{ '--tx': '-22px', '--ty': '288px', '--r': '-75deg', transformOrigin: '48px 64px', animationDelay: '0.1s' } as CSSProperties}>
            <line x1={60} y1={69} x2={52} y2={66} stroke="#b8862f" strokeWidth={10} strokeLinecap="round" />
            <line x1={52} y1={66} x2={36} y2={59} stroke="#d4a24c" strokeWidth={13} strokeLinecap="round" />
            <ellipse cx={34} cy={58.4} rx={3} ry={6.4} fill="#bae6fd" opacity={0.7} />
          </g>
        </g>
      )}
      {avatar === 'pirate' && act === 'win' && (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={`translate(${16 + i * 18} 0)`}>
              <g className="pi-coin" style={{ animationDelay: `${(i * 0.27) % 2.4}s` }}>
                <g className="pi-flip">
                  <ellipse rx={6} ry={6} fill="#facc15" stroke="#a16207" strokeWidth={1.2} />
                  <ellipse rx={3} ry={3} fill="none" stroke="#a16207" strokeWidth={1} />
                </g>
              </g>
            </g>
          ))}
        </g>
      )}
    </g>
  )
}