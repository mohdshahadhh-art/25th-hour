import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import PocketWatch from './PocketWatch'
import ExplodedMovement from './ExplodedMovement'
import CrowdOfClocks from './CrowdOfClocks'
import SeaWindowScene from './SeaWindowScene'
import CelestialChoiceClock from './CelestialChoiceClock'
import SteampunkWeightsClock from './SteampunkWeightsClock'
import ConstellationFinale from './ConstellationFinale'
import ClockFallback from './ClockFallback'
import { createSpiralCameraCurves, sampleCameraAlongSpiral } from '../utils/cameraSpiral'
import { lerp, scrollState } from '../utils/scrollState'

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

function CameraRig({ reducedMotion, maxSpiralT = 0.44 }) {
  const curves = useMemo(() => createSpiralCameraCurves(), [])
  const targetPos = useMemo(() => new THREE.Vector3(), [])
  const targetLook = useMemo(() => new THREE.Vector3(), [])
  const currentLook = useRef(new THREE.Vector3(0, 0, 0))

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const spiralT = scrollState.progress * maxSpiralT
    sampleCameraAlongSpiral(curves, spiralT, targetPos, targetLook)

    // Subtle cursor parallax on camera
    const px = reducedMotion ? 0 : scrollState.pointerX * 0.22
    const py = reducedMotion ? 0 : scrollState.pointerY * 0.14
    targetPos.x += px
    targetPos.y += py

    state.camera.position.lerp(targetPos, reducedMotion ? 1 : dt * 5.5)
    currentLook.current.lerp(targetLook, reducedMotion ? 1 : dt * 5.5)
    state.camera.lookAt(currentLook.current)
  })

  return null
}

export default function SceneCanvas({
  isMobile,
  reducedMotion,
  forceOpen,
  selectedChoice,
  onSelectChoice,
  years,
  onReady,
}) {
  const [webglSupported] = useState(() => checkWebGL())
  const dragStartRef = useRef({ x: 0, y: 0, rotX: 0, rotY: 0 })

  useEffect(() => {
    if (!webglSupported) onReady?.()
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
      aria-label="Interactive 3D clockwork world. Drag to rotate, or drag the pocket watch crown to scrub time."
    >
      <WebGLErrorBoundary>
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          camera={{ position: [0, 0, 6.2], fov: isMobile ? 48 : 38 }}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={() => onReady?.()}
        >
          <CameraRig reducedMotion={reducedMotion} maxSpiralT={1.0} />

          <ambientLight intensity={0.45} color="#EADFC8" />
          <directionalLight position={[4, 5, 5]} intensity={1.7} color="#fff3db" />
          <directionalLight position={[-4, -2, -6]} intensity={0.85} color="#7FB3C8" />
          <pointLight position={[-3.4, 2.1, -18]} intensity={2.2} color="#5C1A1B" distance={14} />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.3}
              color="#EADFC8"
              position={[3, 4, 4]}
              scale={[6, 3, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color="#7FB3C8"
              position={[-4, 1, 2]}
              scale={[4, 5, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={0.95}
              color="#B08A3E"
              position={[0, -4, 2]}
              scale={4}
              target={[0, 0, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            {/* Scene A: The Pocket Watch */}
            <PocketWatch
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              forceOpen={forceOpen}
            />
            {/* Scene B: Exploded Movement */}
            <ExplodedMovement isMobile={isMobile} reducedMotion={reducedMotion} />
            {/* Scene C: Crowd of Clocks + 1880 Oxblood Wall Clock */}
            <CrowdOfClocks isMobile={isMobile} reducedMotion={reducedMotion} />
            {/* Scene D: The 25th Hour & Giant Clock Window Over the Sea */}
            <SeaWindowScene isMobile={isMobile} reducedMotion={reducedMotion} />
            {/* Scene E: Celestial Choice Clock */}
            <CelestialChoiceClock
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              selectedChoice={selectedChoice}
              onSelectChoice={onSelectChoice}
            />
            {/* Scene F: Steampunk Gear Clock with Hanging Weights */}
            <SteampunkWeightsClock
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              years={years}
            />
            {/* Scene G: Constellation Finale */}
            <ConstellationFinale isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>

          {!reducedMotion && (
            <EffectComposer multisampling={isMobile ? 0 : 4}>
              <Bloom
                luminanceThreshold={1.0}
                mipmapBlur
                intensity={isMobile ? 0.45 : 0.8}
                radius={0.6}
              />
            </EffectComposer>
          )}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  )
}
