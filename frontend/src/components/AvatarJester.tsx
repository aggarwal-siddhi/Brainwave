interface Props { size?: number; animate?: boolean}
export default function AvatarJester({ size = 160, animate = true }: Props) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" fill="none">
      <style>{`
        @keyframes jestBounce{0%,100%{transform:translateY(0) rotate(-1deg);}25%{transform:translateY(-10px) rotate(2deg);}75%{transform:translateY(-5px) rotate(-2deg);}}
        @keyframes jestBell{0%,100%{transform:rotate(-15deg);}50%{transform:rotate(15deg);}}
        @keyframes jestBlink{0%,85%,100%{transform:scaleY(1);}92%{transform:scaleY(0.1);}}
        .jeb{animation:${animate?'jestBounce 2s ease-in-out infinite':'none'};transform-origin:50px 130px;}
        .jbl{animation:${animate?'jestBell 0.5s ease-in-out infinite':'none'};transform-origin:center top;}
        .jee{animation:${animate?'jestBlink 3s ease-in-out infinite':'none'};transform-origin:center;}
      `}</style>
      <g className="jeb">
        {/* Legs */}
        <rect x="36" y="108" width="11" height="28" rx="4" fill="#dc2626"/>
        <rect x="53" y="108" width="11" height="28" rx="4" fill="#7c3aed"/>
        <ellipse cx="42" cy="136" rx="9" ry="4" fill="#b91c1c"/>
        <ellipse cx="58" cy="136" rx="9" ry="4" fill="#6d28d9"/>
        {/* Body */}
        <path d="M25 74 Q25 115 38 115 L62 115 Q75 115 75 74 Z" fill="#dc2626"/>
        {/* Body split color */}
        <path d="M50 74 L50 115 L62 115 Q75 115 75 74 Z" fill="#7c3aed"/>
        {/* Collar */}
        <path d="M32 74 Q50 84 68 74 Q62 68 50 70 Q38 68 32 74Z" fill="#fbbf24"/>
        {/* Left arm */}
        <path d="M25 80 Q12 92 14 108" stroke="#dc2626" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="14" cy="110" r="5" fill="#fbbf24"/>
        <g className="jbl" style={{transformOrigin:'14px 110px'}}>
          <circle cx="14" cy="118" r="4" fill="#f59e0b"/>
          <circle cx="14" cy="118" r="2" fill="#fbbf24"/>
        </g>
        {/* Right arm */}
        <path d="M75 80 Q88 92 86 108" stroke="#7c3aed" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="86" cy="110" r="5" fill="#fbbf24"/>
        {/* Neck */}
        <rect x="44" y="60" width="12" height="12" rx="3" fill="#fde68a"/>
        {/* Head */}
        <ellipse cx="50" cy="48" rx="23" ry="25" fill="#fde68a"/>
        {/* Jester hat - two points */}
        <path d="M28 30 Q20 10 36 8 Q42 20 50 24" fill="#dc2626"/>
        <path d="M72 30 Q80 10 64 8 Q58 20 50 24" fill="#7c3aed"/>
        <path d="M28 30 Q50 18 72 30 Q68 36 50 38 Q32 36 28 30Z" fill="#fbbf24"/>
        {/* Bells on hat tips */}
        <g className="jbl" style={{transformOrigin:'34px 10px'}}>
          <circle cx="34" cy="10" r="5" fill="#f59e0b"/>
          <circle cx="34" cy="14" r="2" fill="#92400e"/>
        </g>
        <g className="jbl" style={{transformOrigin:'66px 10px',animationDelay:'0.25s'}}>
          <circle cx="66" cy="10" r="5" fill="#f59e0b"/>
          <circle cx="66" cy="14" r="2" fill="#92400e"/>
        </g>
        {/* Eyes - big and silly */}
        <g className="jee"><circle cx="41" cy="48" r="6" fill="white"/><circle cx="42" cy="48" r="3.5" fill="#dc2626"/><circle cx="43" cy="47" r="1.5" fill="white"/></g>
        <g className="jee"><circle cx="59" cy="48" r="6" fill="white"/><circle cx="60" cy="48" r="3.5" fill="#7c3aed"/><circle cx="61" cy="47" r="1.5" fill="white"/></g>
        {/* Big grin */}
        <path d="M37 60 Q50 72 63 60" stroke="#92400e" strokeWidth="2" strokeLinecap="round" fill="none"/>
        <path d="M37 60 Q50 70 63 60 Q56 65 50 65 Q44 65 37 60Z" fill="white" opacity="0.8"/>
        {/* Rosy cheeks */}
        <circle cx="33" cy="55" r="5" fill="#f43f5e" opacity="0.3"/>
        <circle cx="67" cy="55" r="5" fill="#f43f5e" opacity="0.3"/>
      </g>
    </svg>
  )
}