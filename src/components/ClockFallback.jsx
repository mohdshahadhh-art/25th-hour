import React from 'react'

// Static fallback rendered if WebGL is unavailable or fails
export default function ClockFallback() {
  const plates = Array.from({ length: 25 }, (_, i) => {
    const angle = (i / 25) * Math.PI * 2 - Math.PI / 2
    const x = 150 + Math.cos(angle) * 108
    const y = 150 + Math.sin(angle) * 108
    const deg = (i / 25) * 360
    const is25 = i === 0
    return { x, y, deg, is25, i }
  })

  return (
    <div className="clock-fallback" aria-hidden="true">
      <svg viewBox="0 0 300 300" className="clock-fallback-svg">
        <defs>
          <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#CC9E4C" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#CC9E4C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="150" cy="150" r="134" fill="none" stroke="#c29855" strokeWidth="2.5" opacity="0.5" />
        <circle cx="150" cy="150" r="82" fill="#2e1d13" stroke="#c29855" strokeWidth="1.5" opacity="0.8" />
        <circle cx="150" cy="42" r="36" fill="url(#goldGlow)" />
        {plates.map((p) => (
          <rect
            key={p.i}
            x={p.x - 7}
            y={p.y - 13}
            width={p.is25 ? 16 : 14}
            height={p.is25 ? 28 : 24}
            rx="2"
            transform={`rotate(${p.deg} ${p.x} ${p.y})`}
            fill={p.is25 ? '#CC9E4C' : '#8B9EA5'}
            opacity={p.is25 ? 1 : 0.72}
          />
        ))}
        <line x1="150" y1="150" x2="150" y2="92" stroke="#c29855" strokeWidth="3" strokeLinecap="round" />
        <line x1="150" y1="150" x2="190" y2="150" stroke="#c29855" strokeWidth="2" strokeLinecap="round" />
        <circle cx="150" cy="150" r="6" fill="#CC9E4C" />
      </svg>
    </div>
  )
}
