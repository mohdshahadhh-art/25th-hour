import React, { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import Clock3D from './Clock3D'
import ClockFallback from './ClockFallback'
import { scrollState } from '../utils/scrollState'

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return <ClockFallback />
    }
    return this.props.children
  }
}

function checkWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

export default function SceneCanvas({
  isMobile,
  reducedMotion,
  hoveredPlate,
  setHoveredPlate,
  onClick25th,
  selectedChoice,
  years,
  activeSqueezeIndex,
  onReady,
}) {
  const [webglSupported] = useState(() => checkWebGL())
  const dragStartRef = useRef({ x: 0, y: 0, rotX: 0, rotY: 0 })

  useEffect(() => {
    if (!webglSupported) {
      onReady?.()
    }
  }, [webglSupported, onReady])

  if (!webglSupported) {
    return (
      <div className="scene-fixed">
        <ClockFallback />
      </div>
    )
  }

  const handlePointerDown = (e) => {
    scrollState.isDragging = true
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rotX: scrollState.dragRotX,
      rotY: scrollState.dragRotY,
    }
  }

  const handlePointerMove = (e) => {
    if (!scrollState.isDragging) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y
    scrollState.dragRotY = dragStartRef.current.rotY + dx * 0.008
    scrollState.dragRotX = Math.max(
      -0.65,
      Math.min(0.65, dragStartRef.current.rotX + dy * 0.006)
    )
  }

  const handlePointerUp = () => {
    scrollState.isDragging = false
  }

  return (
    <div
      className="scene-fixed"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      aria-label="Interactive 3D 25-hour clock. Drag to rotate or hover hour plates."
    >
      <WebGLErrorBoundary>
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          camera={{ position: [0, 0, 6.8], fov: isMobile ? 48 : 40 }}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={() => onReady?.()}
        >
          <ambientLight intensity={0.35} color="#E0D0B6" />
          <directionalLight position={[4, 5, 5]} intensity={1.6} color="#fff2dc" />
          <directionalLight position={[-4, -2, 3]} intensity={0.75} color="#8B9EA5" />
          <pointLight position={[0, -3, 2]} intensity={0.8} color="#6B2717" />

          {/* Self-contained procedural studio reflections for brushed brass */}
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#f5e6cc"
              position={[3, 4, 4]}
              scale={[6, 3, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#8B9EA5"
              position={[-4, 1, 2]}
              scale={[4, 5, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={0.9}
              color="#CC9E4C"
              position={[0, -4, 2]}
              scale={4}
              target={[0, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <Clock3D
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              hoveredPlate={hoveredPlate}
              setHoveredPlate={setHoveredPlate}
              onClick25th={onClick25th}
              selectedChoice={selectedChoice}
              years={years}
              activeSqueezeIndex={activeSqueezeIndex}
            />
          </Suspense>

          {!reducedMotion && (
            <EffectComposer multisampling={isMobile ? 0 : 4}>
              <Bloom
                luminanceThreshold={1.0}
                mipmapBlur
                intensity={isMobile ? 0.5 : 0.85}
                radius={0.62}
              />
            </EffectComposer>
          )}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  )
}
