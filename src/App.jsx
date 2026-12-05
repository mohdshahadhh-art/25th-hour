import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import SceneCanvas from './components/SceneCanvas'
import {
  HOUR_CHOICES,
  HOW_IT_WORKS_STEPS,
  SQUEEZE_GROUPS,
} from './data/storyData'
import { clamp, lerp, scrollState } from './utils/scrollState'

// RGB triplets for smooth continuous background blending
const COLOR_STOPS = [
  { p: 0.0, bg: [68, 44, 27], text: [224, 208, 182], isLight: false }, // Bistre #442C1B
  { p: 0.22, bg: [92, 36, 22], text: [224, 208, 182], isLight: false }, // Warm Seal Brown #6B2717 blend
  { p: 0.36, bg: [68, 44, 27], text: [224, 208, 182], isLight: false }, // Bistre
  { p: 0.50, bg: [224, 208, 182], text: [68, 44, 27], isLight: true }, // Dun #E0D0B6
  { p: 0.63, bg: [224, 208, 182], text: [68, 44, 27], isLight: true }, // Dun hold
  { p: 0.74, bg: [68, 44, 27], text: [224, 208, 182], isLight: false }, // Bistre
  { p: 1.0, bg: [54, 33, 19], text: [224, 208, 182], isLight: false }, // Deep Bistre finale
]

function sampleColorStops(p) {
  for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
    const a = COLOR_STOPS[i]
    const b = COLOR_STOPS[i + 1]
    if (p >= a.p && p <= b.p) {
      const t = (p - a.p) / (b.p - a.p || 1)
      const bg = a.bg.map((v, idx) => Math.round(lerp(v, b.bg[idx], t)))
      const text = a.text.map((v, idx) => Math.round(lerp(v, b.text[idx], t)))
      return {
        bg: `rgb(${bg[0]}, ${bg[1]}, ${bg[2]})`,
        text: `rgb(${text[0]}, ${text[1]}, ${text[2]})`,
        isLight: t > 0.5 ? b.isLight : a.isLight,
      }
    }
  }
  const last = COLOR_STOPS[COLOR_STOPS.length - 1]
  return {
    bg: `rgb(${last.bg.join(',')})`,
    text: `rgb(${last.text.join(',')})`,
    isLight: last.isLight,
  }
}

export default function App() {
  const prefersReducedMotion = useReducedMotion()
  const reducedMotion = !!prefersReducedMotion

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [sceneReady, setSceneReady] = useState(false)
  const [hoveredPlate, setHoveredPlate] = useState(null)
  const [selectedChoice, setSelectedChoice] = useState(HOUR_CHOICES[0])
  const [years, setYears] = useState(1)
  const [email, setEmail] = useState('')
  const [reserved, setReserved] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [activeSqueezeIndex, setActiveSqueezeIndex] = useState(0)
  const [dayHourLabel, setDayHourLabel] = useState('00:00')
  const [isLightTheme, setIsLightTheme] = useState(false)
  const [pulseActive, setPulseActive] = useState(false)

  const pageRef = useRef(null)
  const chapterRefs = {
    reveal: useRef(null),
    choices: useRef(null),
    signup: useRef(null),
  }

  // Responsive breakpoint check
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Safety timeout so loading screen never blocks
  useEffect(() => {
    const timer = setTimeout(() => setSceneReady(true), 2000)
    return () => clearTimeout(timer)
  }, [])

  // Pointer parallax tracking
  useEffect(() => {
    if (reducedMotion) return
    const onPointerMove = (e) => {
      scrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [reducedMotion])

  // Continuous scroll loop: background blend, motion blur, day progress, squeeze step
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
      smoothVel = lerp(smoothVel, rawVel, 0.18)
      scrollState.velocity = smoothVel

      const root = pageRef.current
      if (root) {
        const sampled = sampleColorStops(p)
        root.style.setProperty('--bg-color', sampled.bg)
        root.style.setProperty('--text-color', sampled.text)
        root.style.setProperty('--day-progress', `${(p * 100).toFixed(2)}%`)

        // Subtle velocity motion blur (lighter on mobile, off for reduced motion)
        const maxBlur = isMobile ? 0.9 : 2.4
        const blurPx = reducedMotion
          ? 0
          : clamp((smoothVel - 2) * 0.06, 0, maxBlur)
        const stretch = reducedMotion
          ? 1
          : 1 + clamp((smoothVel - 2) * 0.0007, 0, isMobile ? 0.01 : 0.024)

        root.style.setProperty('--motion-blur', `${blurPx.toFixed(2)}px`)
        root.style.setProperty('--motion-stretch', stretch.toFixed(4))

        setIsLightTheme((prev) =>
          prev !== sampled.isLight ? sampled.isLight : prev
        )
      }

      // Day progress clock readout (00:00 -> 25:00)
      const totalHours = Math.min(25, Math.floor(p * 25.4))
      const formatted = `${String(totalHours).padStart(2, '0')}:00`
      setDayHourLabel((prev) => (prev !== formatted ? formatted : prev))

      // Squeeze active group
      if (p >= 0.11 && p <= 0.29) {
        const idx = clamp(
          Math.floor(((p - 0.11) / 0.18) * SQUEEZE_GROUPS.length),
          0,
          SQUEEZE_GROUPS.length - 1
        )
        setActiveSqueezeIndex((prev) => (prev !== idx ? idx : prev))
      }

      // Trigger subtle CSS pulse when 25th plate locks in
      setPulseActive(scrollState.burstAmount > 0.15)

      rafId = requestAnimationFrame(update)
    }

    rafId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafId)
  }, [isMobile, reducedMotion])

  const extraHours = useMemo(() => years * 365, [years])
  const extraDays = useMemo(() => ((years * 365) / 24).toFixed(1), [years])

  const scrollToSection = (ref) => {
    ref?.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'center',
    })
  }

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

  return (
    <div
      ref={pageRef}
      className={`page-shell ${isLightTheme ? 'is-light-theme' : ''} ${
        pulseActive ? 'is-pulsing' : ''
      }`}
    >
      {/* Loading Screen */}
      <div
        className={`loading-screen ${sceneReady ? 'is-hidden' : ''}`}
        aria-hidden={sceneReady}
      >
        <div className="loading-inner">
          <div className="loading-ring" />
          <p className="loading-text">Calibrating the 25th hour…</p>
        </div>
      </div>

      {/* Subtle gear/tick watermark & film grain */}
      <div className="bg-watermark" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Giant outlined poster typography behind the 3D clock */}
      <div className="poster-type-layer" aria-hidden="true">
        <span className="poster-numeral">25</span>
        <span className="poster-title">THE 25TH HOUR</span>
      </div>

      {/* Single Fixed 3D Canvas */}
      <SceneCanvas
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        hoveredPlate={hoveredPlate}
        setHoveredPlate={setHoveredPlate}
        onClick25th={() => scrollToSection(chapterRefs.choices)}
        selectedChoice={selectedChoice}
        years={years}
        activeSqueezeIndex={activeSqueezeIndex}
        onReady={() => setSceneReady(true)}
      />

      {/* Edge day-progress indicator */}
      <aside className="day-progress" aria-label="Progress through the 25-hour day">
        <span className="day-progress-time">{dayHourLabel}</span>
        <div className="day-progress-track">
          <div className="day-progress-fill" />
        </div>
        <span className="day-progress-end">25:00</span>
      </aside>

      {/* Main 7-Chapter Continuous Story */}
      <main className="story-flow">
        {/* 1. Opening */}
        <section className="chapter chapter-opening" aria-label="Opening">
          <motion.div
            className="chapter-card"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="headline-xl">
              You have 24 hours.
              <br />
              Today, you get <span className="gold-accent">25</span>.
            </h1>
            <p className="lead-copy">
              Every clock on earth stops at twenty-four. Ours opens one quiet
              space beyond it.
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn-primary"
                onClick={() => scrollToSection(chapterRefs.reveal)}
              >
                Claim your hour
              </button>
              <span className="drag-hint">Drag the clock · Hover any hour</span>
            </div>
          </motion.div>
        </section>

        {/* 2. The Squeeze */}
        <section className="chapter chapter-squeeze" aria-label="The squeeze">
          <motion.div
            className="chapter-card"
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <h2 className="headline-lg">Where the twenty-four go.</h2>
            <ul className="squeeze-list">
              {SQUEEZE_GROUPS.map((group, idx) => (
                <li
                  key={group.id}
                  className={`squeeze-item ${
                    activeSqueezeIndex === idx ? 'is-active' : ''
                  }`}
                  onMouseEnter={() => setActiveSqueezeIndex(idx)}
                >
                  <div className="squeeze-row">
                    <span className="squeeze-name">{group.label}</span>
                    <span className="squeeze-hours">{group.hours}</span>
                  </div>
                  <p className="squeeze-note">{group.note}</p>
                </li>
              ))}
            </ul>
            <p className="closing-bridge">
              By the time the day is yours, it’s over. Unless you add one hour
              that belongs to nothing on that list.
            </p>
          </motion.div>
        </section>

        {/* 3. The 25th Hour Reveal */}
        <section
          ref={chapterRefs.reveal}
          className="chapter chapter-reveal"
          aria-label="The 25th hour"
        >
          <motion.div
            className="chapter-card chapter-card-center"
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.45 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="headline-xl">
              One more hour.
              <br />
              <span className="gold-accent">Entirely yours.</span>
            </h2>
            <p className="lead-copy">
              The brass ring widens, a twenty-fifth plate locks into place, and
              for sixty calibrated minutes, nothing else is scheduled.
            </p>
            <p className="closing-bridge">
              Now ask yourself: what would you spend it on?
            </p>
          </motion.div>
        </section>

        {/* 4. What Would You Do? (Dun light section + 3D-tilted film gallery cards) */}
        <section
          ref={chapterRefs.choices}
          className="chapter chapter-choices"
          aria-label="What would you do with your hour"
        >
          <motion.div
            className="choices-wrapper"
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.75 }}
          >
            <h2 className="headline-lg">What would you do with your hour?</h2>
            <p className="lead-copy">
              Pick one to engrave on the gold plate above.
            </p>

            <div className="film-gallery" role="radiogroup" aria-label="Choose how to spend your 25th hour">
              {HOUR_CHOICES.map((choice, idx) => {
                const isSelected = selectedChoice.id === choice.id
                return (
                  <button
                    key={choice.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedChoice(choice)}
                    className={`film-card ${isSelected ? 'is-selected' : ''}`}
                    style={{ '--card-tilt': `${(idx - 2) * 2.2}deg` }}
                  >
                    <span className="film-card-tag">{choice.tag}</span>
                    <span className="film-card-title">{choice.title}</span>
                  </button>
                )
              })}
            </div>

            <motion.div
              key={selectedChoice.id}
              className="choice-example"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <span className="choice-example-label">
                On your 25th plate: {selectedChoice.plateLabel}
              </span>
              <p className="choice-example-text">{selectedChoice.example}</p>
            </motion.div>

            <p className="closing-bridge">
              One hour sounds small—until you watch it stack.
            </p>
          </motion.div>
        </section>

        {/* 5. The Numbers (Years Slider 1-10) */}
        <section className="chapter chapter-numbers" aria-label="The numbers">
          <motion.div
            className="chapter-card"
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <h2 className="headline-lg">
              {extraHours.toLocaleString()} extra hours.
              <br />
              <span className="gold-accent">{extraDays} full days</span> back.
            </h2>
            <p className="lead-copy">
              One hour a day is 365 hours a year—more than 15 full days of life
              you would otherwise never live.
            </p>

            <div className="slider-box">
              <div className="slider-header">
                <label htmlFor="years-slider" className="slider-label">
                  Years with the 25th hour
                </label>
                <span className="slider-value">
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
              <div className="slider-ticks" aria-hidden="true">
                <span>1 yr</span>
                <span>5 yrs</span>
                <span>10 yrs</span>
              </div>
            </div>

            <p className="closing-bridge">
              Here is how those sixty minutes arrive each day.
            </p>
          </motion.div>
        </section>

        {/* 6. How It Works */}
        <section className="chapter chapter-how" aria-label="How it works">
          <motion.div
            className="chapter-card"
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <h2 className="headline-lg">Three quiet steps.</h2>
            <ol className="steps-list">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <li key={step.number} className="step-item">
                  <span className="step-num">{step.number}</span>
                  <div>
                    <h3 className="step-title">{step.title}</h3>
                    <p className="step-body">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="closing-bridge">
              Your day is ready to hold twenty-five.
            </p>
          </motion.div>
        </section>

        {/* 7. Sign-up Finale */}
        <section
          ref={chapterRefs.signup}
          className="chapter chapter-signup"
          aria-label="Reserve your hour"
        >
          <motion.div
            className="signup-card"
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="headline-xl">Take back an hour.</h2>
            <p className="lead-copy">
              Leave your email to reserve your first 25th hour when invitations
              open.
            </p>

            {reserved ? (
              <div className="reserve-success" role="status" aria-live="polite">
                <span className="gold-accent">Your hour is reserved.</span>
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
                <button type="submit" className="btn-primary">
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
