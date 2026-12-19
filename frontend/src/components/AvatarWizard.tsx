import type { Expression } from './AvatarCharacter'
interface Props { size?: number; animate?: boolean; expression?: Expression }
export default function AvatarWizard({ size = 160, animate = true, expression = 'thinking' }: Props) {
  const eyeStyle = {
    thinking: { pupilX: 43, pupilY: 50, browStroke: 'white', mouthD: 'M44 59 Q50 64 56 59' },
    stressed: { pupilX: 43, pupilY: 52, browStroke: '#ef4444', mouthD: 'M44 62 Q50 59 56 62' },
    confident: { pupilX: 44, pupilY: 49, browStroke: '#fbbf24', mouthD: 'M43 59 Q50 66 57 59' },
    excited: { pupilX: 43, pupilY: 50, browStroke: '#fbbf24', mouthD: 'M42 58 Q50 68 58 58' },
  }[expression]

  const isExcited = expression === 'excited'
  const isStressed = expression === 'stressed'

  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" fill="none">
      <style>{`
        @keyframes wizSway{0%,100%{transform:rotate(-2deg);}50%{transform:rotate(2deg);}}
        @keyframes wizStar{0%,100%{opacity:1;transform:scale(1);}50%{opacity:0.4;transform:scale(0.7);}}
        @keyframes wizBlink{0%,88%,100%{transform:scaleY(1);}93%{transform:scaleY(0.1);}}
        @keyframes wizSpell{0%,100%{transform:translateY(0);}40%{transform:translateY(-12px);}60%{transform:translateY(-10px);}}
        @keyframes wizShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-3px);}75%{transform:translateX(3px);}}
        @keyframes spellSpark{0%{opacity:0;transform:scale(0);}50%{opacity:1;transform:scale(1.5);}100%{opacity:0;transform:scale(0);}}
        .wzb{animation:${animate ? (isExcited ? 'wizSpell 0.6s ease-in-out infinite' : isStressed ? 'wizShake 0.4s ease-in-out infinite' : 'wizSway 4s ease-in-out infinite') : 'none'};transform-origin:50px 130px;}
        .wzs{animation:${animate?'wizStar 2s ease-in-out infinite':'none'};}
        .wze{animation:${animate?'wizBlink 5s ease-in-out infinite':'none'};transform-origin:center;}
        .spark{animation:${animate && isExcited ?'spellSpark 0.8s ease-in-out infinite':'none'};}
      `}</style>
      <g className="wzb">
        <rect x="35" y="108" width="12" height="28" rx="4" fill="#4c1d95"/>
        <rect x="53" y="108" width="12" height="28" rx="4" fill="#4c1d95"/>
        <ellipse cx="41" cy="136" rx="9" ry="4" fill="#3b0764"/>
        <ellipse cx="59" cy="136" rx="9" ry="4" fill="#3b0764"/>
        <path d="M22 72 Q22 118 40 118 L60 118 Q78 118 78 72 Z" fill="#5b21b6"/>
        <g className="wzs"><text x="28" y="95" fontSize="8" fill="#fbbf24">★</text></g>
        <g className="wzs" style={{animationDelay:'0.7s'}}><text x="62" y="108" fontSize="6" fill="#fbbf24">★</text></g>
        <g className="wzs" style={{animationDelay:'1.4s'}}><text x="45" y="112" fontSize="5" fill="#c4b5fd">✦</text></g>
        {/* Staff arm */}
        <path d="M22 78 Q8 90 10 115" stroke="#5b21b6" strokeWidth="9" strokeLinecap="round"/>
        <line x1="10" y1="115" x2="6" y2="135" stroke="#92400e" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="6" cy="136" r="5" fill="#f59e0b"/>
        <g className="wzs"><circle cx="6" cy="136" r="3" fill="#fef08a"/></g>
        {/* Spell sparks when excited */}
        {isExcited && <>
          <g className="spark" style={{animationDelay:'0s'}}><text x="-2" y="125" fontSize="10">✨</text></g>
          <g className="spark" style={{animationDelay:'0.3s'}}><text x="-5" y="110" fontSize="8">⚡</text></g>
          <g className="spark" style={{animationDelay:'0.6s'}}><text x="2" y="138" fontSize="7">★</text></g>
        </>}
        {/* Stressed sweat drop */}
        {isStressed && <ellipse cx="68" cy="40" rx="3" ry="5" fill="#93c5fd" opacity="0.8"/>}
        <path d="M78 78 Q90 88 88 100" stroke="#5b21b6" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="88" cy="102" r="5" fill="#c4b5fd"/>
        <rect x="44" y="62" width="12" height="10" rx="3" fill="#fde68a"/>
        <ellipse cx="50" cy="50" rx="22" ry="24" fill="#fde68a"/>
        <path d="M34 62 Q40 75 50 78 Q60 75 66 62" fill="white" opacity="0.9"/>
        <path d="M38 65 Q44 72 50 74 Q56 72 62 65" fill="#e5e7eb"/>
        <path d="M28 34 L50 2 L72 34 Z" fill="#4c1d95"/>
        <ellipse cx="50" cy="34" rx="26" ry="6" fill="#6d28d9"/>
        <path d="M34 34 L50 10 L66 34" fill="#5b21b6"/>
        <g className="wzs"><circle cx="50" cy="6" r="4" fill="#fbbf24"/></g>
        {/* Eyes with expression */}
        <g className="wze">
          <ellipse cx="42" cy="50" rx="4" ry={isExcited ? 5 : 4} fill="white"/>
          <circle cx={eyeStyle.pupilX} cy={eyeStyle.pupilY} r="2.5" fill="#1e1b4b"/>
          <circle cx="44" cy="49" r="1" fill="white"/>
        </g>
        <g className="wze">
          <ellipse cx="58" cy="50" rx="4" ry={isExcited ? 5 : 4} fill="white"/>
          <circle cx={eyeStyle.pupilX + 16} cy={eyeStyle.pupilY} r="2.5" fill="#1e1b4b"/>
          <circle cx="60" cy="49" r="1" fill="white"/>
        </g>
        {/* Eyebrows */}
        <path d="M37 44 Q42 41 46 44" stroke={eyeStyle.browStroke} strokeWidth={isStressed ? 3 : 2.5} strokeLinecap="round"/>
        <path d="M54 44 Q58 41 63 44" stroke={eyeStyle.browStroke} strokeWidth={isStressed ? 3 : 2.5} strokeLinecap="round"/>
        {/* Mouth */}
        <path d={eyeStyle.mouthD} stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        {/* Excited: open mouth with exclamation */}
        {isExcited && <ellipse cx="50" cy="62" rx="5" ry="3" fill="#92400e" opacity="0.6"/>}
      </g>
    </svg>
  )
}