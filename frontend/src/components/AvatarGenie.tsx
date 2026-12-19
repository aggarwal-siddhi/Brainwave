import type { Expression } from './AvatarCharacter'
interface Props { size?: number; animate?: boolean; expression?: Expression }
export default function AvatarGenie({ size = 160, animate = true, expression = 'thinking' }: Props) {
  const isExcited = expression === 'excited'
  const isStressed = expression === 'stressed'
  const isConfident = expression === 'confident'

  const mouthD = {
    thinking: 'M43 60 Q50 66 57 60',
    stressed: 'M43 63 Q50 60 57 63',
    confident: 'M42 59 Q50 67 58 59',
    excited: 'M41 58 Q50 70 59 58',
  }[expression]

  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" fill="none">
      <style>{`
        @keyframes genieFloat{0%,100%{transform:translateY(0) rotate(-2deg);}50%{transform:translateY(-8px) rotate(2deg);}}
        @keyframes genieBlink{0%,88%,100%{transform:scaleY(1);}93%{transform:scaleY(0.1);}}
        @keyframes genieSpin{0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}
        @keyframes genieShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-4px);}75%{transform:translateX(4px);}}
        @keyframes smokeSwirl{0%{opacity:0;transform:scale(0.5) rotate(0deg);}50%{opacity:0.7;transform:scale(1.2) rotate(180deg);}100%{opacity:0;transform:scale(0.8) rotate(360deg);}}
        .gb{animation:${animate ? (isExcited ? 'genieSpin 1s ease-in-out infinite' : isStressed ? 'genieShake 0.5s ease-in-out infinite' : 'genieFloat 3s ease-in-out infinite') : 'none'};transform-origin:50px 120px;}
        .ge{animation:${animate?'genieBlink 4s ease-in-out infinite':'none'};transform-origin:center;}
        .smoke{animation:${animate && isExcited ? 'smokeSwirl 1s ease-in-out infinite' : 'none'};}
      `}</style>
      <g className="gb">
        <ellipse cx="50" cy="128" rx="22" ry="10" fill="#7c3aed" opacity="0.3"/>
        <path d="M32 100 Q50 118 68 100 Q72 125 50 132 Q28 125 32 100" fill="#8b5cf6"/>
        {/* Smoke swirls when excited */}
        {isExcited && <>
          <g className="smoke" style={{animationDelay:'0s'}}><text x="30" y="130" fontSize="12">🌀</text></g>
          <g className="smoke" style={{animationDelay:'0.5s'}}><text x="55" y="135" fontSize="8">💫</text></g>
        </>}
        <ellipse cx="50" cy="85" rx="20" ry="22" fill="#6d28d9"/>
        <rect x="30" y="90" width="40" height="6" rx="3" fill="#f59e0b"/>
        <circle cx="50" cy="93" r="3" fill="#fbbf24"/>
        <path d="M30 80 Q18 88 20 98" stroke="#6d28d9" strokeWidth="8" strokeLinecap="round"/>
        <path d="M70 80 Q82 88 80 98" stroke="#6d28d9" strokeWidth="8" strokeLinecap="round"/>
        <circle cx="20" cy="100" r="5" fill="#c4b5fd"/>
        <circle cx="80" cy="100" r="5" fill="#c4b5fd"/>
        {/* Stressed sweat */}
        {isStressed && <ellipse cx="68" cy="45" rx="2.5" ry="4" fill="#93c5fd" opacity="0.9"/>}
        {/* Confident smug cheek */}
        {isConfident && <ellipse cx="62" cy="58" rx="5" ry="3" fill="#f9a8d4" opacity="0.5"/>}
        <rect x="44" y="62" width="12" height="10" rx="4" fill="#c4b5fd"/>
        <ellipse cx="50" cy="52" rx="22" ry="24" fill="#c4b5fd"/>
        <ellipse cx="50" cy="32" rx="22" ry="10" fill="#7c3aed"/>
        <path d="M28 32 Q50 20 72 32 Q70 36 50 38 Q30 36 28 32" fill="#8b5cf6"/>
        <circle cx="50" cy="30" r="4" fill="#f59e0b"/>
        {/* Eyes */}
        <g className="ge">
          <ellipse cx="42" cy="52" rx="4" ry={isExcited ? 5 : 4.5} fill="white"/>
          <circle cx={isConfident ? 44 : 43} cy="52" r="2.5" fill="#1e1b4b"/>
          <circle cx="44" cy="51" r="1" fill="white"/>
        </g>
        <g className="ge">
          <ellipse cx="58" cy="52" rx="4" ry={isExcited ? 5 : 4.5} fill="white"/>
          <circle cx={isConfident ? 60 : 59} cy="52" r="2.5" fill="#1e1b4b"/>
          <circle cx="60" cy="51" r="1" fill="white"/>
        </g>
        {/* Eyebrows */}
        <path d="M38 46 Q42 44 46 46" stroke={isStressed ? '#ef4444' : '#4c1d95'} strokeWidth={isStressed ? 2.5 : 1.5} strokeLinecap="round"/>
        <path d="M54 46 Q58 44 62 46" stroke={isStressed ? '#ef4444' : '#4c1d95'} strokeWidth={isStressed ? 2.5 : 1.5} strokeLinecap="round"/>
        {/* Mouth */}
        <path d={mouthD} stroke="#4c1d95" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {isExcited && <ellipse cx="50" cy="63" rx="5" ry="3" fill="#4c1d95" opacity="0.5"/>}
        <circle cx="28" cy="55" r="3" fill="#f59e0b"/>
        <circle cx="72" cy="55" r="3" fill="#f59e0b"/>
      </g>
    </svg>
  )
}