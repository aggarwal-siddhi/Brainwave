interface Props { size?: number; animate?: boolean}
export default function AvatarDetective({ size = 160, animate = true }: Props) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" fill="none">
      <style>{`
        @keyframes detLean{0%,100%{transform:rotate(-1deg);}50%{transform:rotate(2deg);}}
        @keyframes detMag{0%,100%{transform:rotate(-10deg);}50%{transform:rotate(10deg) translate(3px,-3px);}}
        .deb{animation:${animate?'detLean 4s ease-in-out infinite':'none'};transform-origin:50px 130px;}
        .dem{animation:${animate?'detMag 3s ease-in-out infinite':'none'};transform-origin:15px 108px;}
      `}</style>
      <g className="deb">
        <rect x="38" y="108" width="10" height="28" rx="4" fill="#1e293b"/>
        <rect x="52" y="108" width="10" height="28" rx="4" fill="#1e293b"/>
        <ellipse cx="43" cy="136" rx="8" ry="4" fill="#0f172a"/>
        <ellipse cx="57" cy="136" rx="8" ry="4" fill="#0f172a"/>
        <path d="M25 75 Q25 115 38 115 L62 115 Q75 115 75 75 Z" fill="#334155"/>
        <path d="M50 75 L40 90 L35 75" fill="#475569"/>
        <path d="M50 75 L60 90 L65 75" fill="#475569"/>
        <path d="M50 75 L47 95 L50 100 L53 95 Z" fill="#dc2626"/>
        <path d="M25 80 Q12 90 15 105" stroke="#334155" strokeWidth="9" strokeLinecap="round"/>
        <g className="dem">
          <circle cx="10" cy="108" r="8" stroke="#94a3b8" strokeWidth="2.5" fill="rgba(148,163,184,0.15)"/>
          <line x1="16" y1="114" x2="22" y2="120" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round"/>
        </g>
        <path d="M75 80 Q88 88 85 100" stroke="#334155" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="85" cy="102" r="5" fill="#94a3b8"/>
        <rect x="44" y="62" width="12" height="10" rx="3" fill="#fde68a"/>
        <ellipse cx="50" cy="50" rx="22" ry="24" fill="#fde68a"/>
        <ellipse cx="50" cy="30" rx="26" ry="5" fill="#1e293b"/>
        <rect x="34" y="10" width="32" height="22" rx="4" fill="#1e293b"/>
        <rect x="34" y="27" width="32" height="4" fill="#475569"/>
        <ellipse cx="42" cy="50" rx="4" ry="4" fill="white"/><circle cx="43" cy="50" r="2.5" fill="#1e293b"/><circle cx="44" cy="49" r="1" fill="white"/>
        <ellipse cx="58" cy="50" rx="4" ry="4" fill="white"/><circle cx="59" cy="50" r="2.5" fill="#1e293b"/><circle cx="60" cy="49" r="1" fill="white"/>
        <path d="M38 44 Q42 42 46 44" stroke="#92400e" strokeWidth="2" strokeLinecap="round"/>
        <path d="M54 44 Q58 42 62 44" stroke="#92400e" strokeWidth="2" strokeLinecap="round"/>
        <path d="M44 61 Q50 60 56 61" stroke="#92400e" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
        <path d="M43 57 Q47 59 50 57 Q53 59 57 57" stroke="#92400e" strokeWidth="2" strokeLinecap="round" fill="none"/>
      </g>
    </svg>
  )
}