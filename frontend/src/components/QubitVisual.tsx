interface Props {
  state: '0' | '1' | '+' | '-'
  size?: number
  active?: boolean
}

/** Stylised single-qubit state visual (|0>,|1>,|+>,|->). */
export default function QubitVisual({ state, size = 84, active }: Props) {
  const showPlus = state === '+' || state === '-'
  const excited = state === '1' || state === '-'
  const diagonal = showPlus
  const flip = state === '-'

  const w = size
  const h = size
  const cx = w / 2
  const cy = h / 2
  const r = w * 0.36

  // arrow endpoints on circle
  const angle = flip ? -Math.PI / 4 : Math.PI / 4 // |-> points down-right-ish
  const ex = cx + Math.cos(angle) * r
  const ey = cy - Math.sin(angle) * r

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={active ? 'glow-card rounded-full' : ''}>
      <defs>
        <radialGradient id={`qb-${state}`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor={excited ? '#7dd3fc' : '#0ea5e9'} stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0b1220" stopOpacity="0.2" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#qb-${state})`} stroke="#22d3ee" strokeOpacity="0.6" strokeWidth="1.5" />
      {/* measurement axis hint */}
      <line x1={cx - r * 0.7} y1={cy} x2={cx + r * 0.7} y2={cy} stroke="#334155" strokeWidth="1" />
      <line x1={cx} y1={cy - r * 0.7} x2={cx} y2={cy + r * 0.7} stroke="#334155" strokeWidth="1" />
      {/* arrow */}
      <line
        x1={cx}
        y1={cy}
        x2={diagonal ? ex : cx}
        y2={diagonal ? ey : excited ? cy + r * 0.75 : cy - r * 0.75}
        stroke="#22d3ee"
        strokeWidth="2.5"
        markerEnd="url(#arrow)"
      />
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#22d3ee" />
        </marker>
      </defs>
    </svg>
  )
}
