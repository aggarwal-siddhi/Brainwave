import type { CSSProperties } from 'react'

export type Act = 'idle' | 'prep' | 'reveal' | 'win' | 'fail' | 'lost' | 'confused' | 'angry'
type Pt = [number, number]

export interface ActPose {
  l: Pt
  r: Pt
  out?: boolean
  wobble: 'rub' | 'sway' | 'shake' | 'clap' | 'scratch' | 'none'
}

/* What the avatar is doing right now, from the game scene + the engine's mood. */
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

/* Hand targets in screen space (the right hand is mirrored by LiveAvatar). */
export const ACT_POSES: Record<string, ActPose> = {
  juggle:  { l: [46, 196],  r: [154, 196], wobble: 'rub' },
  orb:     { l: [86, 176],  r: [114, 176], wobble: 'sway' },
  spell:   { l: [30, 110],  r: [170, 110], wobble: 'sway' },
  magnify: { l: [62, 200],  r: [148, 98],  wobble: 'none' },
  show:    { l: [54, 88],   r: [150, 100], wobble: 'none' },
  lookout: { l: [64, 76],   r: [112, 176], wobble: 'none' },
  oops:    { l: [52, 176],  r: [148, 176], wobble: 'none' },
}

export const ACT_LOOK: Record<string, { face: string; pose: string }> = {
  'genie:prep':      { face: 'confident', pose: 'orb' },
  'genie:reveal':    { face: 'proud',     pose: 'orb' },
  'genie:fail':      { face: 'worried',   pose: 'oops' },
  'wizard:prep':     { face: 'confident', pose: 'spell' },
  'wizard:reveal':   { face: 'proud',     pose: 'spell' },
  'wizard:fail':     { face: 'worried',   pose: 'oops' },
  'detective:prep':  { face: 'thinking',  pose: 'magnify' },
  'detective:reveal':{ face: 'confident', pose: 'magnify' },
  'detective:win':   { face: 'excited',   pose: 'show' },
  'detective:fail':  { face: 'worried',   pose: 'oops' },
  'jester:prep':     { face: 'confident', pose: 'juggle' },
  'jester:reveal':   { face: 'happy',     pose: 'juggle' },
  'jester:fail':     { face: 'worried',   pose: 'oops' },
  'pirate:prep':     { face: 'confident', pose: 'lookout' },
  'pirate:reveal':   { face: 'happy',     pose: 'lookout' },
  'pirate:fail':     { face: 'worried',   pose: 'oops' },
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

const CSS = `
@keyframes laRide{0%,100%{transform:translateX(-9px) rotate(-3deg);}50%{transform:translateX(9px) rotate(3deg);}}
@keyframes laFall{0%{transform:translate(0,0) rotate(0deg);}20%{transform:translate(8px,-6px) rotate(8deg);}55%{transform:translate(-18px,40px) rotate(-30deg);}78%{transform:translate(-8px,66px) rotate(-12deg);}100%{transform:translate(0,70px) rotate(-6deg);}}
@keyframes laBow{0%,100%{transform:translateY(0) scaleY(1);}35%,65%{transform:translateY(16px) scaleY(0.93);}}
@keyframes laSpin{0%,15%{transform:scaleX(1);}50%{transform:scaleX(-1);}85%,100%{transform:scaleX(1);}}
@keyframes laJolt{0%{transform:translate(0,0) rotate(0);}12%{transform:translate(-10px,0) rotate(-3deg);}26%{transform:translate(8px,0) rotate(2.5deg);}42%{transform:translate(-5px,0) rotate(-1.5deg);}60%{transform:translate(3px,0) rotate(1deg);}100%{transform:translate(0,0) rotate(0);}}
@keyframes laLurch{0%{transform:rotate(0);}20%{transform:rotate(9deg);}45%{transform:rotate(-7deg);}70%{transform:rotate(4deg);}100%{transform:rotate(0);}}
.la-ride{animation:laRide 2.2s ease-in-out infinite;transform-origin:100px 334px;}
.la-fall{animation:laFall 1.5s cubic-bezier(.3,.1,.5,1) forwards;transform-origin:100px 262px;}
.la-bow{animation:laBow 2.4s ease-in-out infinite;transform-origin:100px 262px;}
.la-spin{animation:laSpin 1.8s ease-in-out infinite;transform-origin:100px 200px;}
.la-jolt{animation:laJolt 0.9s ease-out forwards;transform-origin:100px 262px;}
.la-lurch{animation:laLurch 1.6s ease-in-out forwards;transform-origin:100px 262px;}

@keyframes jwSpin{to{transform:rotate(360deg);}}
@keyframes jwRoll{0%{transform:translateX(0) rotate(0deg);}100%{transform:translateX(120px) rotate(900deg);}}
@keyframes jwTip{0%{transform:rotate(0deg);}100%{transform:rotate(-85deg);}}
@keyframes jbX{0%{transform:translateX(-50px);}50%{transform:translateX(50px);}100%{transform:translateX(-50px);}}
@keyframes jbY{0%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.6,.4,1);}25%{transform:translateY(-62px);animation-timing-function:cubic-bezier(.6,0,.8,.4);}50%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.6,.4,1);}75%{transform:translateY(-62px);animation-timing-function:cubic-bezier(.6,0,.8,.4);}100%{transform:translateY(0);}}
@keyframes jbDropX{to{transform:translateX(var(--dx));}}
@keyframes jbDropY{0%{transform:translateY(0);animation-timing-function:ease-in;}40%{transform:translateY(141px);animation-timing-function:ease-out;}58%{transform:translateY(112px);animation-timing-function:ease-in;}72%{transform:translateY(141px);animation-timing-function:ease-out;}86%{transform:translateY(128px);animation-timing-function:ease-in;}100%{transform:translateY(141px);}}
@keyframes jfOrbit{to{transform:rotate(360deg);}}
@keyframes jfShow{to{opacity:1;}}
@keyframes fxFall{from{transform:translate(0,0) rotate(0deg);}to{transform:translate(var(--tx),var(--ty)) rotate(var(--r));}}
@keyframes dtDrop{0%{transform:translate(0,0) rotate(0deg);animation-timing-function:ease-in;}68%{transform:translate(10px,176px) rotate(160deg);animation-timing-function:ease-out;}82%{transform:translate(12px,158px) rotate(190deg);animation-timing-function:ease-in;}100%{transform:translate(14px,176px) rotate(210deg);}}
@keyframes glint{0%,60%,100%{opacity:0;transform:scale(.3);}75%{opacity:1;transform:scale(1);}}
@keyframes coinRain{0%{transform:translateY(-20px);opacity:0;}8%{opacity:1;}100%{transform:translateY(300px);opacity:1;}}
@keyframes coinFlip{0%,100%{transform:scaleX(1);}50%{transform:scaleX(0.2);}}
@keyframes confetti{0%{transform:translateY(-20px) rotate(0deg);opacity:0;}8%{opacity:1;}100%{transform:translateY(300px) rotate(540deg);opacity:1;}}
@keyframes orbPulse{0%,100%{transform:scale(0.9);}50%{transform:scale(1.12);}}
@keyframes orbFizz{0%{transform:scale(1);opacity:1;}100%{transform:scale(0);opacity:0;}}
@keyframes gnSmoke{0%{opacity:.7;transform:translate(0,0) scale(.5);}100%{opacity:0;transform:translate(var(--dx),-54px) scale(2.1);}}
@keyframes burst{0%{transform:scale(.2);opacity:1;}70%{opacity:1;}100%{transform:scale(1.5);opacity:0;}}
@keyframes wzPulse{0%,100%{transform:scale(0.95);}50%{transform:scale(1.05);}}
@keyframes wzRays{to{transform:rotate(360deg);}}
@keyframes wzRise{0%{opacity:0;transform:translateY(0) scale(.5);}20%{opacity:1;}100%{opacity:0;transform:translateY(-70px) scale(1);}}
@keyframes wzFlash{0%{opacity:.95;transform:scale(.2);}100%{opacity:0;transform:scale(2.6);}}
@keyframes wzHat{0%{opacity:1;transform:translate(0,0) rotate(0deg);}70%{opacity:1;}100%{opacity:0;transform:translate(80px,-110px) rotate(540deg);}}
.jw-spin{animation:jwSpin 1.5s linear infinite;}
.jw-roll{animation:jwRoll 1.8s cubic-bezier(.2,.6,.3,1) forwards;}
.jw-tip{animation:jwTip 0.9s ease-in forwards;}
.jb-x{animation:jbX 2.1s linear infinite;}
.jb-y{animation:jbY 2.1s linear infinite;}
.jb-dx{animation:jbDropX 1.6s ease-out forwards;}
.jb-dy{animation:jbDropY 1.6s linear forwards;}
.jf-star{opacity:0;animation:jfOrbit 1.6s linear infinite,jfShow .2s 1.5s forwards;}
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
`

interface P {
  avatar: string
  act: Act
}

const BALLS = ['#ef4444', '#facc15', '#38bdf8']

function Wheel({ spin }: { spin?: boolean }) {
  return (
    <g className={spin ? 'jw-spin' : ''} style={{ transformOrigin: '100px 300px' }}>
      <circle cx={100} cy={300} r={32} fill="none" stroke="#2b2b2b" strokeWidth={5} />
      {[0, 45, 90, 135].map(a => (
        <line key={a} x1={100} y1={268} x2={100} y2={332} stroke="#9ca3af" strokeWidth={1.6} transform={`rotate(${a} 100 300)`} />
      ))}
      <circle cx={100} cy={270} r={3.2} fill="#ef4444" />
      <circle cx={100} cy={300} r={5} fill="#eab308" />
    </g>
  )
}

function Post() {
  return (
    <g>
      <line x1={100} y1={300} x2={100} y2={266} stroke="#6b7280" strokeWidth={4} strokeLinecap="round" />
      <rect x={86} y={262} width={28} height={8} rx={4} fill="#3a2a1c" />
    </g>
  )
}

/* drawn behind the body, outside its animation */
export function ActsBack({ avatar, act }: P) {
  const aura = avatar === 'wizard' && (act === 'prep' || act === 'reveal' || act === 'win')
  const scale = act === 'reveal' ? 1.3 : act === 'prep' ? 0.9 : 1
  const balls: { x: number; dx: string; c: string }[] = [
    { x: 46, dx: '-60px', c: BALLS[0] },
    { x: 100, dx: '20px', c: BALLS[1] },
    { x: 154, dx: '70px', c: BALLS[2] },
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

      {avatar === 'jester' && (act === 'prep' || act === 'reveal') && (
        <g>
          <ellipse cx={100} cy={336} rx={38} ry={4} fill="rgba(0,0,0,0.2)" />
          <g className="la-ride">
            <Post />
            <Wheel spin />
          </g>
        </g>
      )}

      {avatar === 'jester' && act === 'fail' && (
        <g>
          <ellipse cx={100} cy={336} rx={44} ry={4} fill="rgba(0,0,0,0.2)" />
          <g className="jw-tip" style={{ transformOrigin: '100px 300px' }}>
            <Post />
          </g>
          <g className="jw-roll" style={{ transformOrigin: '100px 300px' }}>
            <Wheel />
          </g>
          {balls.map((b, i) => (
            <g key={i} transform={`translate(${b.x} 186)`}>
              <g className="jb-dx" style={{ '--dx': b.dx, animationDelay: `${0.15 + i * 0.1}s` } as CSSProperties}>
                <g className="jb-dy" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
                  <circle r={7} fill={b.c} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
                </g>
              </g>
            </g>
          ))}
        </g>
      )}
    </g>
  )
}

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

/* drawn in front of the body and arms, inside the body's animation */
export function ActsFront({ avatar, act }: P) {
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
      {avatar === 'jester' && holding && (
        <g>
          {BALLS.map((c, i) => (
            <g key={i} transform="translate(100 186)">
              <g className="jb-x" style={{ animationDelay: `${-i * 0.7}s` }}>
                <g className="jb-y" style={{ animationDelay: `${-i * 0.7}s` }}>
                  <circle r={7} fill={c} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
                  <circle cx={-2} cy={-2.4} r={1.8} fill="#fff" opacity={0.7} />
                </g>
              </g>
            </g>
          ))}
        </g>
      )}
      {avatar === 'jester' && act === 'win' && (
        <g>
          {BALLS.map((c, i) => (
            <circle key={i} cx={[48, 60, 54][i]} cy={[74, 74, 62][i]} r={7} fill={c} stroke="rgba(0,0,0,0.25)" strokeWidth={1} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} className="je-conf" x={14 + i * 15} y={0} width={6} height={9} rx={1.5}
              fill={['#ef4444', '#facc15', '#38bdf8', '#22c55e'][i % 4]} style={{ animationDelay: `${(i * 0.21) % 2.4}s` }} />
          ))}
        </g>
      )}
      {avatar === 'jester' && act === 'fail' && (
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
          <g className="fx-fall" style={{ '--tx': '14px', '--ty': '184px', '--r': '40deg', transformOrigin: '76px 77px' } as CSSProperties}>
            <line x1={92} y1={84} x2={74} y2={76} stroke="#7a5a2a" strokeWidth={7} strokeLinecap="round" />
            <line x1={74} y1={76} x2={60} y2={69} stroke="#b8862f" strokeWidth={10} strokeLinecap="round" />
          </g>
          <g className="fx-fall" style={{ '--tx': '-22px', '--ty': '192px', '--r': '-75deg', transformOrigin: '48px 64px', animationDelay: '0.1s' } as CSSProperties}>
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