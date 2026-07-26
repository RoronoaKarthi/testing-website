import { useState } from 'react'
import { motion } from 'framer-motion'

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

const NEEDLE_COLORS = {
  clear: 'var(--sun)',
  cloudy: 'var(--sky)',
  fog: '#9fb2ba',
  drizzle: 'var(--cyan)',
  rain: '#3a86ff',
  snow: '#4FC3F7',
  storm: 'var(--grape)',
}

export default function Dial({ tempC, min, max, group }) {
  const [hover, setHover] = useState(null) // { angle, value }
  const cx = 110, cy = 110, r = 88
  const startA = -220, endA = 40
  const clamp = Math.max(min, Math.min(max, tempC))
  const frac = (clamp - min) / (max - min || 1)
  const needleA = startA + frac * (endA - startA)
  const needleColor = NEEDLE_COLORS[group] || 'var(--gold)'

  const ticks = []
  for (let i = 0; i <= 10; i++) {
    const a = startA + (i / 10) * (endA - startA)
    const p1 = polar(cx, cy, r, a)
    const p2 = polar(cx, cy, r - 10, a)
    ticks.push({ a, p1, p2, i })
  }

  const arcStart = polar(cx, cy, r, startA)
  const arcEnd = polar(cx, cy, r, endA)
  const largeArc = endA - startA > 180 ? 1 : 0
  const restTip = polar(cx, cy, r - 18, startA)
  const restBase1 = polar(cx, cy, 6, startA + 90)
  const restBase2 = polar(cx, cy, 6, startA - 90)
  const rotateBy = needleA - startA

  const handleMove = (e) => {
    const svg = e.currentTarget
    const rect = svg.getBoundingClientRect()
    const scale = 220 / rect.width
    const x = (e.clientX - rect.left) * scale
    const y = (e.clientY - rect.top) * scale
    const dx = x - cx, dy = y - cy
    const dist = Math.hypot(dx, dy)
    if (dist < 30 || dist > r + 20) { setHover(null); return }
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    if (angle < startA - 5 || angle > endA + 5) {
      // normalize wrap-around for the ~280deg sweep
      if (angle > 0) angle -= 360
    }
    if (angle < startA || angle > endA) { setHover(null); return }
    const f = (angle - startA) / (endA - startA)
    const value = min + f * (max - min)
    setHover({ angle, value })
  }

  return (
    <div style={{ position: 'relative' }}>
      <motion.svg
        viewBox="0 0 220 220"
        className="dial-svg"
        onMouseMove={handleMove}
        onMouseLeave={() => setHover(null)}
        style={{ cursor: 'crosshair', overflow: 'visible' }}
      >
        {/* pulsing ambient glow behind the dial, colored by condition */}
        <motion.circle
          cx={cx}
          cy={cy}
          r={r - 4}
          fill={needleColor}
          opacity={0.05}
          animate={{ opacity: [0.03, 0.1, 0.03], scale: [1, 1.04, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />

        <path
          d={`M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 ${largeArc} 1 ${arcEnd.x} ${arcEnd.y}`}
          stroke="var(--line)"
          strokeWidth="3"
          fill="none"
          strokeDasharray="340"
          strokeDashoffset="340"
        >
          <animate attributeName="stroke-dashoffset" from="340" to="0" dur="1s" fill="freeze" calcMode="spline" keySplines="0.22 1 0.36 1" />
        </path>

        {ticks.map(({ p1, p2, i }) => (
          <motion.line
            key={i}
            x1={p1.x.toFixed(1)} y1={p1.y.toFixed(1)}
            x2={p2.x.toFixed(1)} y2={p2.y.toFixed(1)}
            stroke="var(--line)"
            strokeWidth={2}
            animate={{ stroke: hover && Math.round((hover.value - min) / (max - min) * 10) === i ? needleColor : 'var(--line)' }}
            transition={{ duration: 0.15 }}
          />
        ))}

        <g>
          <motion.polygon
            points={`${restTip.x.toFixed(1)},${restTip.y.toFixed(1)} ${restBase1.x.toFixed(1)},${restBase1.y.toFixed(1)} ${restBase2.x.toFixed(1)},${restBase2.y.toFixed(1)}`}
            fill={needleColor}
            initial={{ rotate: 0 }}
            animate={{ rotate: rotateBy, scale: hover ? 1.08 : 1 }}
            transition={{ rotate: { duration: 1.1, ease: [0.16, 1, 0.3, 1] }, scale: { type: 'spring', stiffness: 300, damping: 15 } }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
          />
        </g>

        <motion.circle
          cx={cx}
          cy={cy}
          r={7}
          fill={needleColor}
          initial={{ scale: 0 }}
          animate={{ scale: hover ? 1.3 : 1 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 400, damping: 12 }}
        />

        {hover && (
          <motion.g
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
          >
            {(() => {
              const p = polar(cx, cy, r + 16, hover.angle)
              return (
                <>
                  <circle cx={p.x} cy={p.y} r="14" fill="var(--panel, #1a1a1a)" stroke={needleColor} strokeWidth="1.5" opacity="0.95" />
                  <text x={p.x} y={p.y + 4} fontSize="10" fontFamily="IBM Plex Mono" textAnchor="middle" fill={needleColor} fontWeight="600">
                    {Math.round(hover.value)}°
                  </text>
                </>
              )
            })()}
          </motion.g>
        )}
      </motion.svg>
    </div>
  )
}
