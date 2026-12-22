import type { Avatar } from '../types/game'
import { ActsBack, ActsFront, HairBack, HairFront, ACT_POSES, actFor, armsHidden, bodyClass, hatGone, lookFor, useFlick, useLate } from './AvatarActs'

export type Mood = 'neutral' | 'thinking' | 'worried' | 'confident' | 'confused' | 'angry'
export type Scene = 'playing' | 'guessing' | 'continue' | 'won' | 'lost'

interface Props {
  avatar: Avatar
  size?: number
  mood?: Mood
  scene?: Scene
}

/* ---------- geometry ---------- */
const SL = { x: 66, y: 146 }
const L1 = 36
const L2 = 32

function norm(a: number) {
  let x = a % 360
  if (x > 180) x -= 360
  if (x <= -180) x += 360
  return x
}

// Two-bone IK for the left arm. Right arm is the mirror image, so targets are given in left-arm space.
function solve(tx: number, ty: number, out = false) {
  const dx = tx - SL.x
  const dy = ty - SL.y
  const raw = Math.hypot(dx, dy) || 1
  const d = Math.min(Math.max(raw, Math.abs(L1 - L2) + 0.5), L1 + L2 - 0.5)
  const k = d / raw
  const px = SL.x + dx * k
  const py = SL.y + dy * k
  const base = Math.atan2(py - SL.y, px - SL.x)
  const A = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))))
  const elbowAt = (a: number) => ({ x: SL.x + L1 * Math.cos(a), y: SL.y + L1 * Math.sin(a) })
  const c1 = base + A
  const c2 = base - A
  const pick = out
    ? (elbowAt(c1).x < elbowAt(c2).x ? c1 : c2)
    : (elbowAt(c1).y > elbowAt(c2).y ? c1 : c2)
  const el = elbowAt(pick)
  const phi2 = Math.atan2(py - el.y, px - el.x)
  const u = (pick * 180) / Math.PI - 90
  const f = (phi2 * 180) / Math.PI - 90 - u
  return { u: norm(u), f: norm(f) }
}

type Pt = [number, number]
interface Pose { l: Pt; r: Pt; out?: boolean; wobble: 'rub' | 'sway' | 'shake' | 'clap' | 'scratch' | 'none' }

// hand targets in screen space; the right arm is mirrored automatically (x -> 200 - x)
const POSES: Record<string, Pose> = {
  clasp:   { l: [97, 184],  r: [103, 184], wobble: 'rub' },
  folded:  { l: [112, 172], r: [88, 172],  wobble: 'sway' },
  chin:    { l: [118, 166], r: [106, 120], wobble: 'none' },
  bite:    { l: [100, 172], r: [104, 108], wobble: 'none' },
  scratch: { l: [100, 176], r: [132, 82],  wobble: 'scratch' },
  fists:   { l: [74, 178],  r: [126, 178], wobble: 'shake' },
  cheer:   { l: [54, 88],   r: [146, 88],  wobble: 'sway' },
  clap:    { l: [96, 162],  r: [104, 162], wobble: 'clap' },
  cheeks:  { l: [72, 108],  r: [128, 108], out: true, wobble: 'none' },
}

interface Face {
  eye: number
  gaze: 'calm' | 'dart' | 'none'
  browL: [number, number]
  browR: [number, number]
  mouth: string
  mouthFill?: string
  cheeks?: number
  whistle?: boolean
}

const M = {
  smile: 'M90 101 Q100 110 110 101',
  smirk: 'M92 103 Q100 106 111 99',
  flat: 'M92 104 L108 104',
  whistle: 'M97 104 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
  frown: 'M91 108 Q100 99 109 108',
  wavy: 'M90 105 Q95 100 100 105 T110 105',
  open: 'M89 100 Q100 119 111 100 Z',
  grit: 'M89 106 Q100 100 111 106',
}

const FACES: Record<string, Face> = {
  neutral:   { eye: 1,    gaze: 'calm', browL: [0, 0],   browR: [0, 0],    mouth: M.smile },
  thinking:  { eye: 1,    gaze: 'calm', browL: [0, 0],   browR: [-5, -10], mouth: M.smirk },
  confident: { eye: 0.55, gaze: 'calm', browL: [1, 4],   browR: [1, -4],   mouth: M.whistle, whistle: true },
  worried:   { eye: 1.1,  gaze: 'dart', browL: [-2, -16], browR: [-2, 16], mouth: M.wavy },
  confused:  { eye: 1,    gaze: 'dart', browL: [-4, 0],  browR: [2, 12],   mouth: M.wavy },
  angry:     { eye: 0.8,  gaze: 'none', browL: [2, 18],  browR: [2, -18],  mouth: M.grit, cheeks: 0.4 },
  excited:   { eye: 1.15, gaze: 'calm', browL: [-5, 0],  browR: [-5, 0],   mouth: M.open, mouthFill: '#5b1a1a' },
  proud:     { eye: 0.12, gaze: 'none', browL: [-1, 0],  browR: [-1, 0],   mouth: M.smile },
  happy:     { eye: 0.9,  gaze: 'calm', browL: [-3, 0],  browR: [-3, 0],   mouth: M.smile, cheeks: 0.25 },
  sad:       { eye: 0.9,  gaze: 'none', browL: [0, -14], browR: [0, 14],   mouth: M.frown },
}

interface Look {
  face: string
  pose: string
}

function decide(scene: Scene, mood: Mood): Look {
  if (scene === 'won') return { face: 'excited', pose: 'cheer' }
  if (scene === 'lost') return { face: 'sad', pose: 'clap' }
  if (scene === 'guessing') return { face: 'proud', pose: 'chin' }
  if (scene === 'continue') return { face: 'happy', pose: 'cheeks' }
  switch (mood) {
    case 'confident': return { face: 'confident', pose: 'folded' }
    case 'worried': return { face: 'worried', pose: 'bite' }
    case 'confused': return { face: 'confused', pose: 'scratch' }
    case 'angry': return { face: 'angry', pose: 'fists' }
    case 'thinking': return { face: 'thinking', pose: 'clasp' }
    default: return { face: 'neutral', pose: 'clasp' }
  }
}

/* ---------- per-avatar styling ---------- */
interface Style {
  skin: string
  body: string
  trim: string
  sleeve: string
  robot?: boolean
}

const STYLES: Record<string, Style> = {
  genie:     { skin: '#e2b48a', body: '#1f5a7a', trim: '#f2c14e', sleeve: '#2b7aa3' },
  detective: { skin: '#f0c8a4', body: '#8a6a49', trim: '#d9c3a0', sleeve: '#9b7a56' },
  pirate:    { skin: '#e0ad84', body: '#7f1d1d', trim: '#d4a24c', sleeve: '#9a2b2b' },
  wizard:    { skin: '#efccae', body: '#4c2a85', trim: '#f2c14e', sleeve: '#5d3a9c' },
  jester:    { skin: '#f3d2b6', body: '#b4232c', trim: '#eab308', sleeve: '#c9343d' },
}

const ROBOT_GLOW: Record<string, string> = {
  neutral: '#5eead4', thinking: '#5eead4', confident: '#86efac', worried: '#fbbf24',
  confused: '#fbbf24', angry: '#f87171', excited: '#5eead4', proud: '#5eead4', happy: '#5eead4', sad: '#93c5fd',
}

/* ---------- pieces ---------- */
function Arm({ pose, s, mirror, wobble, out }: { pose: Pt; s: Style; mirror: boolean; wobble: Pose['wobble']; out?: boolean }) {
  const target: Pt = mirror ? [200 - pose[0], pose[1]] : pose
  const { u, f } = solve(target[0], target[1], out)
  const t = 'transform 0.8s cubic-bezier(.4,0,.2,1)'
  const ex = SL.x
  const ey = SL.y + L1
  const cls = wobble === 'none' ? '' : `w-${wobble}${mirror ? '-r' : '-l'}`
  const arm = (
    <g style={{ transform: `rotate(${u}deg)`, transformOrigin: `${SL.x}px ${SL.y}px`, transition: t }}>
      <line x1={SL.x} y1={SL.y} x2={ex} y2={ey} stroke={s.sleeve} strokeWidth={15} strokeLinecap="round" />
      <g style={{ transform: `rotate(${f}deg)`, transformOrigin: `${ex}px ${ey}px`, transition: t }}>
        <g className={cls} style={{ transformOrigin: `${ex}px ${ey}px` }}>
          <line x1={ex} y1={ey} x2={ex} y2={ey + L2} stroke={s.sleeve} strokeWidth={13} strokeLinecap="round" />
          <circle cx={ex} cy={ey + L2} r={8} fill={s.skin} stroke="rgba(0,0,0,0.18)" strokeWidth={1} />
        </g>
      </g>
    </g>
  )
  return mirror ? <g transform="translate(200 0) scale(-1 1)">{arm}</g> : arm
}

function Hat({ avatar }: { avatar: string }) {
  switch (avatar) {
    case 'genie':
      return (
        <g>
          <path d="M63 72 Q58 36 100 28 Q142 36 137 72 Q120 60 100 60 Q80 60 63 72 Z" fill="#e9e2d0" stroke="#bfb69c" strokeWidth={1.5} />
          <path d="M70 62 Q100 50 130 62" stroke="#cfc6ab" strokeWidth={2} fill="none" />
          <path d="M66 70 Q100 56 134 70" stroke="#1f5a7a" strokeWidth={5} fill="none" />
          <circle cx={100} cy={46} r={6} fill="#7dd3fc" stroke="#f2c14e" strokeWidth={2} />
        </g>
      )
    case 'detective':
      return (
        <g>
          <ellipse cx={100} cy={60} rx={46} ry={9} fill="#5a4630" />
          <path d="M68 60 Q66 30 100 28 Q134 30 132 60 Z" fill="#6b5339" />
          <rect x={68} y={50} width={64} height={7} fill="#2b2118" />
        </g>
      )
    case 'wizard':
      return (
        <g>
          <path d="M62 66 Q100 56 138 66 L116 20 Q112 8 124 2 Q108 6 104 14 Z" fill="#3b1f6e" />
          <ellipse cx={100} cy={66} rx={48} ry={9} fill="#2f1858" />
          <circle cx={96} cy={44} r={2.6} fill="#f2c14e" />
          <circle cx={112} cy={30} r={2} fill="#f2c14e" />
          <circle cx={88} cy={58} r={2} fill="#f2c14e" />
        </g>
      )
    case 'jester':
      return (
        <g>
          <path d="M64 64 Q52 36 36 26 Q62 30 100 52 Q100 60 64 64 Z" fill="#b4232c" />
          <path d="M136 64 Q148 36 164 26 Q138 30 100 52 Q100 60 136 64 Z" fill="#eab308" />
          <path d="M64 64 Q100 54 136 64 L132 72 Q100 62 68 72 Z" fill="#7c1d24" />
          <circle cx={36} cy={26} r={5} fill="#f2c14e" stroke="#a16207" />
          <circle cx={164} cy={26} r={5} fill="#f2c14e" stroke="#a16207" />
        </g>
      )
    case 'pirate':
      return (
        <g>
          <path d="M44 66 Q70 52 100 56 Q130 52 156 66 Q140 74 100 68 Q60 74 44 66 Z" fill="#2b2631" stroke="#d4a24c" strokeWidth={2} />
          <path d="M70 62 Q72 32 100 28 Q128 32 130 62 Q100 54 70 62 Z" fill="#1f1b24" />
          <path d="M74 58 Q100 49 126 58" stroke="#d4a24c" strokeWidth={2} fill="none" />
          <circle cx={100} cy={44} r={5} fill="#f4efe6" />
          <circle cx={98} cy={43} r={1.2} fill="#1f1b24" />
          <circle cx={102} cy={43} r={1.2} fill="#1f1b24" />
          <rect x={98} y={47} width={4} height={3} fill="#f4efe6" />
        </g>
      )
    default:
      return (
        <g>
          <line x1={100} y1={46} x2={100} y2={26} stroke="#737b88" strokeWidth={3} />
          <circle cx={100} cy={23} r={5} fill="#5eead4" />
          <circle cx={63} cy={84} r={5} fill="#737b88" />
          <circle cx={137} cy={84} r={5} fill="#737b88" />
        </g>
      )
  }
}

function Torso({ avatar, s }: { avatar: string; s: Style }) {
  const shoulders = 'M52 262 L52 176 Q52 148 84 144 L116 144 Q148 148 148 176 L148 262 Z'
  return (
    <g>
      {avatar === 'genie' ? (
        <g>
          <path d="M54 150 Q54 146 84 144 L116 144 Q146 146 146 150 L146 190 Q140 222 118 238 Q104 250 114 258 Q94 266 90 246 Q98 232 98 222 Q66 216 54 190 Z" fill={s.body} />
          <rect x={58} y={176} width={84} height={9} fill={s.trim} opacity={0.9} />
          <path d="M88 144 L100 176 L112 144 Z" fill="#e2b48a" opacity={0.9} />
        </g>
      ) : (
        <g>
          <path d={shoulders} fill={s.body} />
          {avatar === 'detective' && (
            <g>
              <path d="M84 144 L100 170 L116 144 L108 144 L100 156 L92 144 Z" fill="#f4efe6" />
              <path d="M96 156 L100 190 L104 156 Z" fill="#7a1f1f" />
              <path d="M84 144 L74 168 L96 156 Z" fill={s.trim} />
              <path d="M116 144 L126 168 L104 156 Z" fill={s.trim} />
            </g>
          )}
          {avatar === 'wizard' && <path d="M100 150 L100 262" stroke={s.trim} strokeWidth={4} />}
          {avatar === 'jester' && (
            <g>
              <path d="M60 150 L100 188 L140 150 L120 144 L100 160 L80 144 Z" fill={s.trim} />
              <path d="M52 262 L52 200 L100 262 Z" fill="#eab308" opacity={0.85} />
            </g>
          )}
          {avatar === 'pirate' && (
            <g>
              <path d="M84 144 L100 178 L116 144 Z" fill="#f1ede4" />
              <path d="M92 152 L108 160 M92 160 L108 168 M94 168 L106 175" stroke="#b9b2a2" strokeWidth={1.5} />
              <path d="M100 178 L100 262" stroke="#5a1414" strokeWidth={3} />
              <path d="M58 150 L142 214" stroke="#2b1b12" strokeWidth={9} />
              <rect x={92} y={178} width={16} height={12} rx={2} fill={s.trim} stroke="#8a6a1f" />
              {[200, 220, 240].map(y => <circle key={y} cx={90} cy={y} r={2.6} fill={s.trim} />)}
            </g>
          )}
          {avatar === 'robot' && (
            <g>
              <rect x={78} y={170} width={44} height={32} rx={6} fill="#3f4650" />
              <circle cx={90} cy={186} r={4} fill={s.trim} />
              <circle cx={110} cy={186} r={4} fill="#f87171" />
            </g>
          )}
        </g>
      )}
    </g>
  )
}

function Effects({ face, mood }: { face: string; mood: Mood }) {
  const notes = face === 'confident'
  return (
    <g style={{ pointerEvents: 'none' }}>
      {notes && [0, 1, 2].map(i => (
        <g key={i} className="fx-note" style={{ animationDelay: `${i * 0.8}s` }}>
          <ellipse cx={116} cy={100} rx={4} ry={3} fill="#60a5fa" />
          <rect x={119} y={86} width={1.8} height={14} fill="#60a5fa" />
          <path d="M120.5 86 Q127 89 124 95" stroke="#60a5fa" strokeWidth={1.8} fill="none" />
        </g>
      ))}
      {face === 'confused' && [0, 1, 2].map(i => (
        <text key={i} className="fx-q" x={62 + i * 38} y={30} fontSize={22} fontWeight={800} fill="#fbbf24" style={{ animationDelay: `${i * 0.7}s` }}>?</text>
      ))}
      {face === 'angry' && [0, 1].map(i => (
        <circle key={i} className="fx-steam" cx={i ? 142 : 58} cy={64} r={9} fill="#ef4444" opacity={0.5} style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      {face === 'worried' && (
        <path className="fx-sweat" d="M136 66 C136 66 130 74 130 78 A6 6 0 0 0 142 78 C142 74 136 66 136 66 Z" fill="#7dd3fc" />
      )}
      {(face === 'excited') && [[40, 50], [160, 56], [30, 120], [170, 124]].map(([x, y], i) => (
        <path key={i} className="fx-spark" d={`M${x} ${y - 8} L${x + 2} ${y - 2} L${x + 8} ${y} L${x + 2} ${y + 2} L${x} ${y + 8} L${x - 2} ${y + 2} L${x - 8} ${y} L${x - 2} ${y - 2} Z`} fill="#fde68a" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      {mood === 'neutral' && null}
    </g>
  )
}

export default function LiveAvatar({ avatar, size = 200, mood = 'neutral', scene = 'playing' }: Props) {
  const s = STYLES[avatar] ?? STYLES.genie
   const act = actFor(scene, mood)
    const late = useLate(avatar, act)
  const flick = useFlick(mood)
  const look = lookFor(avatar, act, late) ?? decide(scene, mood)
  const faceKey = look.face
  const face = FACES[faceKey]
  const pose = POSES[look.pose] ?? ACT_POSES[look.pose]
  const glow = ROBOT_GLOW[faceKey] ?? '#5eead4'
  const tr = 'transform 0.5s ease'
  const eyeX = [88, 112]

  return (
    <svg width={size} height={size * 1.9} viewBox="0 0 200 380" style={{ overflow: 'visible', display: 'block' }}>
      <style>{`
        @keyframes bob{0%,100%{transform:translateY(0) rotate(-0.6deg);}50%{transform:translateY(-6px) rotate(0.6deg);}}
        @keyframes blink{0%,92%,100%{transform:scaleY(1);}95.5%{transform:scaleY(0.08);}}
        @keyframes lookCalm{0%,100%{transform:translate(0,0);}30%{transform:translate(2.2px,0.4px);}65%{transform:translate(-2.2px,0);}}
        @keyframes lookDart{0%,100%{transform:translate(-2.6px,0);}25%{transform:translate(2.6px,-1px);}50%{transform:translate(-1px,1.5px);}75%{transform:translate(2.6px,1px);}}
        @keyframes rubL{0%,100%{transform:rotate(-5deg);}50%{transform:rotate(5deg);}}
        @keyframes rubR{0%,100%{transform:rotate(5deg);}50%{transform:rotate(-5deg);}}
        @keyframes swayA{0%,100%{transform:rotate(-3deg);}50%{transform:rotate(3deg);}}
        @keyframes shakeA{0%,100%{transform:rotate(-7deg);}50%{transform:rotate(7deg);}}
        @keyframes clapA{0%,100%{transform:rotate(-14deg);}45%{transform:rotate(6deg);}}
        @keyframes scratchA{0%,100%{transform:rotate(-9deg);}50%{transform:rotate(9deg);}}
        @keyframes noteUp{0%{opacity:0;transform:translate(0,0);}15%{opacity:1;}100%{opacity:0;transform:translate(26px,-58px);}}
        @keyframes qUp{0%{opacity:0;transform:translateY(8px);}30%{opacity:1;}100%{opacity:0;transform:translateY(-22px);}}
        @keyframes steamUp{0%{opacity:0.6;transform:translateY(0) scale(0.6);}100%{opacity:0;transform:translateY(-34px) scale(1.5);}}
        @keyframes drip{0%{opacity:0;transform:translateY(-4px);}30%{opacity:1;}100%{opacity:0;transform:translateY(22px);}}
        @keyframes twinkle{0%,100%{opacity:0;transform:scale(0.4);}50%{opacity:1;transform:scale(1);}}
        @keyframes antenna{0%,100%{opacity:1;}50%{opacity:0.35;}}
        @keyframes parrotBob{0%,100%{transform:rotate(-3deg);}50%{transform:rotate(4deg);}}
        .la-bob{animation:bob 3.4s ease-in-out infinite;transform-origin:100px 200px;}
        .la-blink{animation:blink 4.6s infinite;}
        .la-look-calm{animation:lookCalm 7s ease-in-out infinite;}
        .la-look-dart{animation:lookDart 1.8s ease-in-out infinite;}
        .w-rub-l{animation:rubL 1.4s ease-in-out infinite;} .w-rub-r{animation:rubR 1.4s ease-in-out infinite;}
        .w-sway-l,.w-sway-r{animation:swayA 3s ease-in-out infinite;}
        .w-shake-l,.w-shake-r{animation:shakeA 0.16s linear infinite;}
        .w-clap-l{animation:clapA 0.55s ease-in-out infinite;} .w-clap-r{animation:clapA 0.55s ease-in-out infinite;}
        .w-scratch-r,.w-scratch-l{animation:scratchA 0.35s ease-in-out infinite;}
        .fx-note{animation:noteUp 2.4s ease-out infinite;opacity:0;}
        .fx-q{animation:qUp 2.2s ease-out infinite;opacity:0;}
        .fx-steam{animation:steamUp 1.1s ease-out infinite;transform-box:fill-box;transform-origin:center;}
        .fx-sweat{animation:drip 1.8s ease-in infinite;}
        .fx-spark{animation:twinkle 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}
        .la-led{animation:antenna 1.6s ease-in-out infinite;}
        .la-parrot{animation:parrotBob 2.6s ease-in-out infinite;}
      `}</style>
            <ActsBack avatar={avatar} act={act} late={late} />
      <g className={bodyClass(avatar, act)}>
        <Torso avatar={avatar} s={s} />
        <rect x={91} y={112} width={18} height={36} rx={6} fill={s.robot ? '#737b88' : s.skin} />
                <HairBack avatar={avatar} />

        {/* head */}
        {s.robot ? (
          <rect x={62} y={46} width={76} height={72} rx={18} fill={s.skin} stroke="#6b7480" strokeWidth={2} />
        ) : (
          <>
            <ellipse cx={65} cy={86} rx={6} ry={9} fill={s.skin} />
            <ellipse cx={135} cy={86} rx={6} ry={9} fill={s.skin} />
            <ellipse cx={100} cy={82} rx={35} ry={37} fill={s.skin} />
            <ellipse cx={100} cy={90} rx={3} ry={4} fill="rgba(0,0,0,0.12)" />
          </>
        )}
        {avatar === 'jester' && <path d="M72 88 l5 -6 l5 6 l-5 6 z" fill="#b4232c" opacity={0.8} />}
        {avatar === 'wizard' && (
          <path d="M66 92 Q68 130 100 154 Q132 130 134 92 Q124 108 100 106 Q76 108 66 92 Z" fill="#f3f4f6" stroke="#d1d5db" strokeWidth={1} />
        )}

        <HairFront avatar={avatar} />
        {/* cheeks (anger / happiness) */}
        {face.cheeks ? (
          <>
            <circle cx={78} cy={95} r={7} fill="#ef4444" opacity={face.cheeks} />
            <circle cx={122} cy={95} r={7} fill="#ef4444" opacity={face.cheeks} />
          </>
        ) : null}

        {/* eyes */}
        {s.robot ? (
          <g>
            {eyeX.map(x => (
              <g key={x} className="la-blink" style={{ transformOrigin: `${x}px 80px` }}>
                <rect x={x - 9} y={72} width={18} height={16} rx={5} fill="#0f172a" />
                <rect x={x - 6} y={76 + (1 - Math.min(1, face.eye)) * 4} width={12} height={Math.max(2, 8 * Math.min(1, face.eye))} rx={3} fill={glow} style={{ filter: `drop-shadow(0 0 4px ${glow})`, transition: tr }} />
              </g>
            ))}
          </g>
        ) : (
          <g>
            {eyeX.map(x => (
              <g key={x} className="la-blink" style={{ transformOrigin: `${x}px 80px` }}>
                <g style={{ transform: `scaleY(${face.eye})`, transformOrigin: `${x}px 80px`, transition: tr }}>
                  <ellipse cx={x} cy={80} rx={7.5} ry={9} fill="#fff" stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
                  <g className={face.gaze === 'dart' ? 'la-look-dart' : face.gaze === 'calm' ? 'la-look-calm' : ''}>
                    <circle cx={x} cy={81} r={3.6} fill="#2a1d14" />
                    <circle cx={x + 1.2} cy={79.6} r={1.1} fill="#fff" />
                  </g>
                </g>
              </g>
            ))}
          </g>
        )}

        {/* brows */}
        {[[88, face.browL, 1], [112, face.browR, -1]].map(([x, b]) => {
          const bb = b as [number, number]
          return (
            <rect key={x as number} x={(x as number) - 8} y={64 + bb[0]} width={16} height={3.6} rx={1.8}
              fill={s.robot ? glow : avatar === 'wizard' ? '#e5e7eb' : '#3a2a1c'}
              style={{ transform: `rotate(${bb[1]}deg)`, transformOrigin: `${x}px ${65.8 + bb[0]}px`, transition: tr }} />
          )
        })}

        {avatar === 'genie' && (
          <path d="M84 96 Q92 91 100 95 Q108 91 116 96 Q108 100 100 97 Q92 100 84 96 Z" fill="#2a1d14" />
        )}

        {avatar === 'pirate' && (
          <g>
            <path d="M72 100 Q76 128 100 134 Q124 128 128 100 Q118 114 100 112 Q82 114 72 100 Z" fill="#2b1b12" />
            <path d="M84 97 Q92 92 100 96 Q108 92 116 97 Q108 101 100 98 Q92 101 84 97 Z" fill="#2b1b12" />
            <path d="M112 74 L134 68 M112 74 L68 66" stroke="#111" strokeWidth={2} />
            <ellipse cx={112} cy={80} rx={9.5} ry={8.5} fill="#111" />
            <circle cx={65} cy={96} r={3} fill="none" stroke="#d4a24c" strokeWidth={2} />
          </g>
        )}

        {/* mouth */}
        <path d={face.mouth} fill={face.mouthFill ?? (face.whistle ? '#3a1f1f' : 'none')}
          stroke={s.robot ? glow : '#4a2a22'} strokeWidth={face.mouth === M.grit ? 3.2 : 2.4} strokeLinecap="round" strokeLinejoin="round" />

        {hatGone(avatar, act) ? null : <Hat avatar={avatar} />}
        {s.robot && <circle className="la-led" cx={100} cy={23} r={3} fill="#fff" opacity={0.6} />}

        {avatar === 'pirate' && (
          <g className="la-parrot" style={{ transformOrigin: '148px 150px' }}>
            <ellipse cx={148} cy={136} rx={8} ry={13} fill="#22c55e" />
            <ellipse cx={152} cy={140} rx={4} ry={8} fill="#15803d" />
            <path d="M146 148 L142 164 M149 148 L150 166" stroke="#ef4444" strokeWidth={3} strokeLinecap="round" />
            <circle cx={147} cy={120} r={7} fill="#22c55e" />
            <path d="M141 118 Q135 121 141 126 Z" fill="#f59e0b" />
            <circle cx={146} cy={118} r={2.2} fill="#fff" />
            <circle cx={145.5} cy={118} r={1} fill="#111" />
            <path d="M144 113 Q147 108 151 112" stroke="#ef4444" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* arms always in front */}
                {!armsHidden(avatar, act) && (
          <>
            <Arm pose={pose.l} s={s} mirror={false} out={pose.out} wobble={pose.wobble === 'scratch' ? 'none' : pose.wobble} />
            <Arm pose={pose.r} s={s} mirror out={pose.out} wobble={pose.wobble === 'scratch' ? 'scratch' : pose.wobble} />
          </>
        )}

        <ActsFront avatar={avatar} act={act} late={late} mood={mood} hand={pose.r} flick={flick} />
        <Effects face={faceKey} mood={mood} />
      </g>
    </svg>
  )
}