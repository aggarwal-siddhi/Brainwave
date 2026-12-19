interface Props { size?: number; animate?: boolean}
export default function AvatarRobot({ size = 160, animate = true }: Props) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 100 140" fill="none">
      <style>{`
        @keyframes robBob{0%,100%{transform:translateY(0);}50%{transform:translateY(-5px);}}
        @keyframes robEye{0%,100%{opacity:1;}50%{opacity:0.2;}}
        .rbb{animation:${animate?'robBob 2s ease-in-out infinite':'none'};}
        .rbe{animation:${animate?'robEye 1.5s ease-in-out infinite':'none'};}
      `}</style>
      <g className="rbb">
        <rect x="36" y="110" width="11" height="26" rx="3" fill="#475569"/>
        <rect x="53" y="110" width="11" height="26" rx="3" fill="#475569"/>
        <rect x="32" y="132" width="18" height="7" rx="3" fill="#334155"/>
        <rect x="50" y="132" width="18" height="7" rx="3" fill="#334155"/>
        <rect x="25" y="72" width="50" height="42" rx="6" fill="#334155"/>
        <rect x="33" y="80" width="34" height="26" rx="4" fill="#1e293b"/>
        <circle cx="40" cy="88" r="3" fill="#22c55e"/>
        <circle cx="50" cy="88" r="3" fill="#3b82f6"/>
        <circle cx="60" cy="88" r="3" fill="#ef4444"/>
        <rect x="36" y="96" width="28" height="4" rx="2" fill="#0f172a"/>
        <rect x="36" y="96" width="16" height="4" rx="2" fill="#22c55e" opacity="0.7"/>
        <rect x="12" y="74" width="13" height="34" rx="6" fill="#475569"/>
        <rect x="75" y="74" width="13" height="34" rx="6" fill="#475569"/>
        <rect x="10" y="104" width="16" height="10" rx="4" fill="#334155"/>
        <rect x="74" y="104" width="16" height="10" rx="4" fill="#334155"/>
        <rect x="43" y="62" width="14" height="12" rx="3" fill="#475569"/>
        <line x1="46" y1="62" x2="46" y2="60" stroke="#94a3b8" strokeWidth="2"/>
        <line x1="54" y1="62" x2="54" y2="60" stroke="#94a3b8" strokeWidth="2"/>
        <rect x="22" y="28" width="56" height="36" rx="8" fill="#334155"/>
        <line x1="50" y1="28" x2="50" y2="22" stroke="#94a3b8" strokeWidth="2"/>
        <circle cx="50" cy="20" r="3" fill="#22c55e"/>
        <g className="rbe">
          <rect x="30" y="36" width="16" height="12" rx="4" fill="#0f172a"/>
          <rect x="33" y="39" width="10" height="6" rx="2" fill="#3b82f6"/>
          <rect x="36" y="40" width="4" height="4" rx="1" fill="#93c5fd"/>
        </g>
        <g className="rbe">
          <rect x="54" y="36" width="16" height="12" rx="4" fill="#0f172a"/>
          <rect x="57" y="39" width="10" height="6" rx="2" fill="#3b82f6"/>
          <rect x="60" y="40" width="4" height="4" rx="1" fill="#93c5fd"/>
        </g>
        <rect x="34" y="54" width="32" height="6" rx="3" fill="#1e293b"/>
        <rect x="37" y="56" width="4" height="2" rx="1" fill="#475569"/>
        <rect x="43" y="56" width="4" height="2" rx="1" fill="#475569"/>
        <rect x="49" y="56" width="4" height="2" rx="1" fill="#475569"/>
        <rect x="55" y="56" width="4" height="2" rx="1" fill="#475569"/>
      </g>
    </svg>
  )
}