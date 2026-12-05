import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import SceneCanvas from './components/SceneCanvas'
import { HOUR_CHOICES, HOW_IT_WORKS_STEPS } from './data/storyData'
import { clamp, lerp, scrollState } from './utils/scrollState'

// Full-journey continuous color blending across Parchment, Blueprint, Oxblood, and Sea Glass
const MODE_STOPS = [
  { p: 0.0, bg: [234, 223, 200], text: [27, 20, 16], mode: 'parchment' },
  { p: 0.146, bg: [234, 223, 200], text: [27, 20, 16], mode: 'parchment' },
  { p: 0.25, bg: [15, 27, 51], text: [234, 223, 200], mode: 'blueprint' },
  { p: 0.382, bg: [92, 26, 27], text: [234, 223, 200], mode: 'oxblood' },
  { p: 0.48, bg: [92, 26, 27], text: [234, 223, 200], mode: 'oxblood' },
  { p: 0.618, bg: [15, 27, 51], text: [234, 223, 200], mode: 'seaglass' },
  { p: 0.74, bg: [15, 27, 51], text: [234, 223, 200], mode: 'blueprint' },
  { p: 0.86, bg: [234, 223, 200], text: [27, 20, 16], mode: 'parchment' },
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

  const [selectedChoice, setSelectedChoice] = useState(HOUR_CHOICES[0])
  const [years, setYears] = useState(1)
  const [email, setEmail] = useState('')
  const [reserved, setReserved] = useState(false)
  const [emailError, setEmailError] = useState('')

  const pageRef = useRef(null)
  const riftRef = useRef(null)
  const audioCtxRef = useRef(null)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize, { passive: true })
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

  // Continuous scroll loop: mode blending, bending-reality skew, and velocity motion blur
  useEffect(() => {
    let rafId
    let lastScrollY = window.scrollY
    let smoothVel = 0

    const update = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      const p = docHeight > 0 ? clamp(window.scrollY / docHeight, 0, 1) : 0
      scrollState.progress = p

      const rawVel = Math.abs(window.scrollY - lastScrollY)
      lastScrollY = window.scrollY
      smoothVel = lerp(smoothVel, rawVel, 0.16)
      scrollState.velocity = smoothVel

      const root = pageRef.current
      if (root) {
        const sampled = sampleMode(p)
        root.style.setProperty('--bg-color', sampled.bg)
        root.style.setProperty('--text-color', sampled.text)
        const bendDeg = reducedMotion ? 0 : Math.sin(p * Math.PI * 4) * 3.0
        root.style.setProperty('--bend-skew', `${bendDeg.toFixed(2)}deg`)

        // Subtle scroll-velocity motion blur (lighter on mobile, off for reduced motion)
        const maxBlur = isMobile ? 0.85 : 2.2
        const blurPx = reducedMotion
          ? 0
          : clamp((smoothVel - 2.5) * 0.055, 0, maxBlur)
        const stretch = reducedMotion
          ? 1
          : 1 + clamp((smoothVel - 2.5) * 0.0006, 0, isMobile ? 0.008 : 0.02)

        root.style.setProperty('--motion-blur', `${blurPx.toFixed(2)}px`)
        root.style.setProperty('--motion-stretch', stretch.toFixed(4))

        setMode((prev) => (prev !== sampled.mode ? sampled.mode : prev))
      }

      setProgressPct(Math.round(p * 100))
      rafId = requestAnimationFrame(update)
    }
    rafId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafId)
  }, [isMobile, reducedMotion])

  const extraHours = useMemo(() => years * 365, [years])
  const extraDays = useMemo(() => ((years * 365) / 24).toFixed(1), [years])

  const handleReserve = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid email address.')
      return
    }
    setEmailError('')
    setReserved(true)
  }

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

      <div className="blueprint-grid" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      <header className="top-bar">
        <span className="mono-label">THE 25TH HOUR · CHRONOMÈTRE XII½</span>
        <button
          type="button"
          className="sound-toggle"
          onClick={() => setSoundOn((s) => !s)}
          aria-pressed={soundOn}
        >
          <span className="mono-label">TICK SOUND: {soundOn ? 'ON' : 'OFF'}</span>
        </button>
      </header>

      <SceneCanvas
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        forceOpen={forceOpen}
        selectedChoice={selectedChoice}
        onSelectChoice={setSelectedChoice}
        years={years}
        onReady={() => setSceneReady(true)}
      />

      <aside className="arc-progress" aria-label="Journey progress">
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

      <main className="story-flow">
        {/* Scene A1: Opening */}
        <section className="chapter chapter-split-left" aria-label="The Pocket Watch">
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mono-callout">01 · CALIBER 1618 · XII½ DIAL</p>
            <h1 className="display-xl bend-headline">
              You have 24 hours.
              <br />
              Today, you get <span className="brass-accent">25</span>.
            </h1>
            <p className="body-lead">
              A normal dial stops at twelve, twice a day. Ours adds a quiet
              half-step—twelve and a half, twice—bending the geometry of a day
              to hold twenty-five.
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn-brass"
                onClick={() => {
                  setForceOpen((o) => !o)
                  if (!forceOpen) {
                    riftRef.current?.scrollIntoView({
                      behavior: reducedMotion ? 'auto' : 'smooth',
                      block: 'center',
                    })
                  }
                }}
              >
                {forceOpen ? 'Close case' : 'Open the dial'}
              </button>
              <span className="mono-hint">
                Drag watch to rotate · Drag crown to scrub time
              </span>
            </div>
          </motion.div>
        </section>

        {/* Scene A2: Bending Reality */}
        <section
          ref={riftRef}
          className="chapter chapter-split-left"
          aria-label="Bending reality"
        >
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <p className="mono-callout">02 · ESCAPEMENT &amp; COSMIC DEPTH</p>
            <h2 className="display-lg bend-headline">
              Twenty-five hours is not real.
              <br />
              So we bent the clock.
            </h2>
            <p className="body-lead">
              Lift the parchment dial and reality thins: beneath the 1:12 gear
              train and four ruby jewels, an unscheduled world turns inside the
              case.
            </p>
            <p className="bridge-line">
              Follow the spiral inward to see what already fills your twenty-four.
            </p>
          </motion.div>
        </section>

        {/* Scene B: The Movement */}
        <section className="chapter chapter-split-right" aria-label="The Movement">
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <p className="mono-callout">03 · EXPLODED MOVEMENT · DAILY ALLOCATION</p>
            <h2 className="display-lg bend-headline">
              Every tooth is already spoken for.
            </h2>
            <p className="body-lead">
              Sleep, work, commute, chores, screens—each gear drives the next in
              strict inverse proportion. Hover any wheel to lift it from the
              blueprint.
            </p>
            <p className="bridge-line">
              And when every gear is locked, the pace begins to crowd.
            </p>
          </motion.div>
        </section>

        {/* Scene C: The Crowd of Clocks (38.2% Oxblood) */}
        <section className="chapter chapter-split-left" aria-label="The Crowd of Clocks">
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <p className="mono-callout">04 · 1880 OXBLOOD · 38.2% PRESSURE</p>
            <h2 className="display-lg bend-headline">
              By the time the day is yours, it’s over.
            </h2>
            <p className="body-lead">
              A hundred clocks tick out of sync while the 1880 wall clock races
              ahead—until one extra gear drops in and slows everything down.
            </p>
            <p className="bridge-line">
              Step through the face of the racing clock into the hour nobody
              else can schedule.
            </p>
          </motion.div>
        </section>

        {/* Scene D: The 25th Hour & Sea Window (61.8% Climax) */}
        <section className="chapter chapter-center" aria-label="The 25th hour over the sea">
          <motion.div
            className="chapter-panel chapter-panel-sea"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.85 }}
          >
            <p className="mono-callout">05 · 61.8% · THE 25TH HOUR</p>
            <h2 className="display-xl bend-headline">
              One more hour.
              <br />
              <span className="aurum-accent">Entirely yours.</span>
            </h2>
            <p className="body-lead">
              A twenty-fifth gear of pure Aurum drops into the train, the gears
              re-mesh, and the clock opens onto calm sea glass—just a table, a
              chair, and sixty unhurried minutes.
            </p>
            <p className="bridge-line">
              Now look up at the celestial dial: what would you spend it on?
            </p>
          </motion.div>
        </section>

        {/* Scene E: What Would You Do? (Celestial Clock) */}
        <section className="chapter chapter-split-left" aria-label="What would you do">
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.75 }}
          >
            <p className="mono-callout">06 · CELESTIAL DIAL · FIVE ORBITING HOURS</p>
            <h2 className="display-lg bend-headline">
              What would you do with your hour?
            </h2>
            <p className="body-lead">
              Click an orbiting clock in 3D or choose below to re-color the
              Aurum glow.
            </p>

            <div className="choice-pills" role="radiogroup" aria-label="Choose how to spend your hour">
              {HOUR_CHOICES.map((c) => {
                const active = selectedChoice.id === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedChoice(c)}
                    className={`choice-pill ${active ? 'is-active' : ''}`}
                  >
                    {c.title}
                  </button>
                )
              })}
            </div>

            <div className="choice-detail">
              <span className="mono-label">ENGRAVED: {selectedChoice.plateLabel.toUpperCase()}</span>
              <p className="choice-detail-text">{selectedChoice.example}</p>
            </div>

            <p className="bridge-line">
              One hour sounds small—until you watch the weights rise.
            </p>
          </motion.div>
        </section>

        {/* Scene F: The Numbers (Steampunk Weights Clock) */}
        <section className="chapter chapter-split-right" aria-label="The numbers">
          <motion.div
            className="chapter-panel"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.75 }}
          >
            <p className="mono-callout">07 · STEAMPUNK COUNTERWEIGHTS</p>
            <h2 className="display-lg bend-headline">
              {extraHours.toLocaleString()} extra hours.
              <br />
              <span className="brass-accent">{extraDays} full days</span> back.
            </h2>
            <p className="body-lead">
              365 extra hours every year—more than 15 full days. Slide the years
              to lift the brass weights and accelerate the gear train.
            </p>

            <div className="slider-box">
              <div className="slider-header">
                <label htmlFor="years-slider" className="mono-label">
                  HORIZON
                </label>
                <span className="slider-val">
                  {years} {years === 1 ? 'year' : 'years'}
                </span>
              </div>
              <input
                id="years-slider"
                type="range"
                min={1}
                max={10}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="years-slider"
              />
            </div>

            <p className="bridge-line">
              Here is how those sixty minutes arrive each day.
            </p>
          </motion.div>
        </section>

        {/* Scene G: How It Works + Constellation Sign-Up */}
        <section className="chapter chapter-center" aria-label="How it works and sign up">
          <motion.div
            className="chapter-panel chapter-panel-finale"
            initial={reducedMotion ? false : { opacity: 0, y: 21 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85 }}
          >
            <p className="mono-callout">08 · CONSTELLATION FINALE · 100%</p>
            <h2 className="display-lg bend-headline">
              Every clock points to twenty-five.
            </h2>

            <ol className="steps-grid">
              {HOW_IT_WORKS_STEPS.map((s) => (
                <li key={s.number} className="step-card">
                  <span className="mono-label">{s.number}</span>
                  <h3 className="step-title">{s.title}</h3>
                  <p className="step-body">{s.body}</p>
                </li>
              ))}
            </ol>

            {reserved ? (
              <div className="reserve-success" role="status" aria-live="polite">
                <span className="aurum-accent">Your hour is reserved.</span>
                <p className="reserve-sub">
                  Engraved for “{selectedChoice.plateLabel}”. We will write when
                  the brass ring opens.
                </p>
              </div>
            ) : (
              <form className="signup-form" onSubmit={handleReserve} noValidate>
                <label htmlFor="reserve-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="reserve-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="email-input"
                  aria-invalid={!!emailError}
                />
                <button type="submit" className="btn-brass">
                  Reserve my hour
                </button>
              </form>
            )}
            {emailError && (
              <p className="error-text" role="alert">
                {emailError}
              </p>
            )}
          </motion.div>
        </section>
      </main>
    </div>
  )
}
