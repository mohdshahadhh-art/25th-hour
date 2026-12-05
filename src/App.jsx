import React, { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import SceneCanvas from './components/SceneCanvas'
import { clamp, lerp, scrollState } from './utils/scrollState'

// Stage 1 mode stops: Parchment (#EADFC8) -> Midnight Blueprint (#0F1B33)
const MODE_STOPS = [
  { p: 0.0, bg: [234, 223, 200], text: [27, 20, 16], mode: 'parchment' },
  { p: 0.45, bg: [234, 223, 200], text: [27, 20, 16], mode: 'parchment' },
  { p: 1.0, bg: [15, 27, 51], text: [234, 223, 200], mode: 'blueprint' },
]

function sampleMode(p) {
  for (let i = 0; i < MODE_STOPS.length - 1; i++) {
    const a = MODE_STOPS[i]
    const b = MODE_STOPS[i + 1]
    if (p >= a.p && p <= b.p) {
      const t = (p - a.p) / (b.p - a.p || 1)
      const bg = a.bg.map((v, idx) => Math.round(lerp(v, b.bg[idx], t)))
      const text = a.text.map((v, idx) => Math.round(lerp(v, b.text[idx], t)))
      return {
        bg: `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`,
        text: `rgb(${text[0]}, ${text[1]}, ${text[2]})`,
        mode: t > 0.5 ? b.mode : a.mode,
      }
    }
  }
  const last = MODE_STOPS[MODE_STOPS.length - 1]
  return {
    bg: `rgb(${last.bg.join(',')})`,
    text: `rgb(${last.text.join(',')})`,
    mode: last.mode,
  }
}

export default function App() {
  const prefersReducedMotion = useReducedMotion()
  const reducedMotion = !!prefersReducedMotion

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [sceneReady, setSceneReady] = useState(false)
  const [forceOpen, setForceOpen] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [mode, setMode] = useState('parchment')
  const [progressPct, setProgressPct] = useState(0)

  const pageRef = useRef(null)
  const mechanismRef = useRef(null)
  const audioCtxRef = useRef(null)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setSceneReady(true), 1800)
    return () => clearTimeout(timer)
  }, [])

  // Optional soft mechanical tick (OFF by default)
  useEffect(() => {
    if (!soundOn || reducedMotion) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx()
    const ctx = audioCtxRef.current
    if (ctx.state === 'suspended') ctx.resume()

    const interval = setInterval(() => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(1400, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.022)
      gain.gain.setValueAtTime(0.035, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.025)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.03)
    }, 500)

    return () => clearInterval(interval)
  }, [soundOn, reducedMotion])

  // Pointer parallax
  useEffect(() => {
    if (reducedMotion) return
    const onPointerMove = (e) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [reducedMotion])

  // Continuous scroll update
  useEffect(() => {
    let rafId
    const update = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const p = docHeight > 0 ? clamp(window.scrollY / docHeight, 0, 1) : 0
      scrollState.progress = p

      const root = pageRef.current
      if (root) {
        const sampled = sampleMode(p)
        root.style.setProperty('--bg-color', sampled.bg)
        root.style.setProperty('--text-color', sampled.text)
        setMode((prev) => (prev !== sampled.mode ? sampled.mode : prev))
      }

      setProgressPct(Math.round(p * 100))
      rafId = requestAnimationFrame(update)
    }
    rafId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const arcCircumference = 2 * Math.PI * 18
  const arcOffset = arcCircumference * (1 - progressPct / 100)

  return (
    <div ref={pageRef} className={`page-shell mode-${mode}`}>
      {/* Loading screen */}
      <div
        className={`loading-screen ${sceneReady ? 'is-hidden' : ''}`}
        aria-hidden={sceneReady}
      >
        <div className="loading-inner">
          <div className="loading-ring" />
          <p className="loading-text">Winding the mainspring…</p>
        </div>
      </div>

      {/* Subtle blueprint grid + vintage film grain */}
      <div className="blueprint-grid" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Top technical header bar (Sutera-inspired) */}
      <header className="top-bar">
        <span className="mono-label">THE 25TH HOUR · CHRONOMÈTRE XXV</span>
        <button
          type="button"
          className="sound-toggle"
          onClick={() => setSoundOn((s) => !s)}
          aria-pressed={soundOn}
        >
          <span className="mono-label">TICK SOUND: {soundOn ? 'ON' : 'OFF'}</span>
        </button>
      </header>

      {/* Fixed 3D Canvas */}
      <SceneCanvas
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        forceOpen={forceOpen}
        onReady={() => setSceneReady(true)}
      />

      {/* Clock-arc progress indicator on screen edge */}
      <aside className="arc-progress" aria-label="Day progress">
        <svg viewBox="0 0 44 44" className="arc-svg" aria-hidden="true">
          <circle
            cx="22"
            cy="22"
            r="18"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />
          <circle
            cx="22"
            cy="22"
            r="18"
            fill="none"
            stroke="#B08A3E"
            strokeWidth="2"
            strokeDasharray={arcCircumference}
            strokeDashoffset={arcOffset}
            strokeLinecap="round"
            transform="rotate(-90 22 22)"
          />
        </svg>
        <span className="mono-label">{String(progressPct).padStart(2, '0')}%</span>
      </aside>

      {/* Stage 1 Content: Golden Ratio 61.8% / 38.2% split */}
      <main className="story-flow">
        {/* Scene A: The Pocket Watch (Opening) */}
        <section className="chapter chapter-split-left" aria-label="The Pocket Watch">
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mono-callout">01 · CALIBER 1618 · POCKET CHRONOMETER</p>
            <h1 className="display-xl">
              You have 24 hours.
              <br />
              Today, you get <span className="brass-accent">25</span>.
            </h1>
            <p className="body-lead">
              Every watch on earth is built to stop at twenty-four. Open the
              case to see the quiet mechanism that makes room for one more.
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn-brass"
                onClick={() => {
                  setForceOpen((o) => !o)
                  if (!forceOpen) {
                    mechanismRef.current?.scrollIntoView({
                      behavior: reducedMotion ? 'auto' : 'smooth',
                      block: 'center',
                    })
                  }
                }}
              >
                {forceOpen ? 'Close case' : 'Open the movement'}
              </button>
              <span className="mono-hint">
                Drag watch to inspect · Drag crown to scrub time
              </span>
            </div>
          </motion.div>
        </section>

        {/* Mechanism inspection chapter (Blueprint mode preview) */}
        <section
          ref={mechanismRef}
          className="chapter chapter-split-left"
          aria-label="Inside the mechanism"
        >
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <p className="mono-callout">02 · ESCAPEMENT &amp; 1:12 GEAR TRAIN</p>
            <h2 className="display-lg">
              Measured in brass,
              <br />
              balanced in gold.
            </h2>
            <p className="body-lead">
              Every tooth meshes in exact inverse proportion. The balance wheel
              beats four times a second; the hour hand moves one-twelfth the
              speed of the minute hand.
            </p>
            <div className="spec-grid">
              <div className="spec-cell">
                <span className="mono-label">HAND RATIO</span>
                <span className="spec-val">1 : 1.618</span>
              </div>
              <div className="spec-cell">
                <span className="mono-label">TRAIN RATIO</span>
                <span className="spec-val">1 : 12</span>
              </div>
              <div className="spec-cell">
                <span className="mono-label">JEWELS</span>
                <span className="spec-val">4 Ruby</span>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  )
}
