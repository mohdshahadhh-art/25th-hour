import React, { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { createClockMaterials, createRomanDialTexture } from './ClockPrimitives'
import { HOUR_CHOICES } from '../data/storyData'
import { SCENE_ANCHORS } from '../utils/cameraSpiral'
import { lerp, scrollState } from '../utils/scrollState'

const CHOICE_GLOWS = {
  call: '#FFD27A',
  learn: '#7FB3C8',
  move: '#e9b86b',
  create: '#ffd894',
  rest: '#a5cfe0',
}

export default function CelestialChoiceClock({
  isMobile,
  reducedMotion,
  selectedChoice,
  onSelectChoice,
}) {
  const orbitGroupRef = useRef()
  const satelliteRefs = useRef([])
  const centerLightRef = useRef()
  const [hoveredId, setHoveredId] = useState(null)

  const materials = useMemo(() => createClockMaterials(), [])
  const celestialDialTex = useMemo(
    () =>
      createRomanDialTexture({
        bgHex: '#0F1B33',
        inkHex: '#FFD27A',
        accentHex: '#B08A3E',
        includeHalf: true,
        signature: 'CELESTIAL XXV',
      }),
    []
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    if (orbitGroupRef.current && !reducedMotion) {
      orbitGroupRef.current.rotation.z = t * 0.1
    }

    HOUR_CHOICES.forEach((choice, idx) => {
      const mesh = satelliteRefs.current[idx]
      if (!mesh) return
      const isHovered = hoveredId === choice.id
      const isSelected = selectedChoice?.id === choice.id
      const targetZ = isHovered || isSelected ? 0.58 : 0.0
      const targetScale = isHovered || isSelected ? 1.24 : 1.0
      mesh.position.z = lerp(mesh.position.z, targetZ, dt * 7)
      mesh.scale.setScalar(lerp(mesh.scale.x, targetScale, dt * 7))
      if (orbitGroupRef.current) {
        mesh.rotation.z = -orbitGroupRef.current.rotation.z
      }
    })

    if (centerLightRef.current && selectedChoice) {
      const targetCol = new THREE.Color(CHOICE_GLOWS[selectedChoice.id] || '#FFD27A')
      centerLightRef.current.color.lerp(targetCol, dt * 5)
    }
  })

  const showLabels = !isMobile && scrollState.progress >= 0.62 && scrollState.progress <= 0.85

  return (
    <group position={SCENE_ANCHORS.E} scale={isMobile ? 0.66 : 1}>
      {/* Central Ornate Blue-and-Gold Celestial Clock */}
      <mesh material={materials.polishedBrass}>
        <torusGeometry args={[1.45, 0.09, 20, 64]} />
      </mesh>
      <mesh material={materials.agedBrass}>
        <torusGeometry args={[1.65, 0.025, 12, 64]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.38, 1.38, 0.08, 64]} />
        <meshStandardMaterial map={celestialDialTex} roughness={0.45} metalness={0.25} />
      </mesh>
      <pointLight ref={centerLightRef} position={[0, 0, 1.2]} color="#FFD27A" intensity={2.2} distance={8} />

      {/* 5 Orbiting Choice Clock Faces */}
      <group ref={orbitGroupRef}>
        {HOUR_CHOICES.map((choice, idx) => {
          const a = (idx / HOUR_CHOICES.length) * Math.PI * 2 - Math.PI / 2
          const r = 2.45
          const x = Math.cos(a) * r
          const y = Math.sin(a) * r
          const isSelected = selectedChoice?.id === choice.id
          const isHovered = hoveredId === choice.id

          return (
            <group
              key={choice.id}
              ref={(el) => (satelliteRefs.current[idx] = el)}
              position={[x, y, 0]}
              onPointerOver={(e) => {
                e.stopPropagation()
                setHoveredId(choice.id)
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                setHoveredId(null)
                document.body.style.cursor = 'auto'
              }}
              onClick={(e) => {
                e.stopPropagation()
                onSelectChoice?.(choice)
              }}
            >
              <mesh material={isSelected ? materials.aurum25 : materials.agedBrass}>
                <torusGeometry args={[0.42, 0.035, 14, 36]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.39, 0.39, 0.05, 32]} />
                <meshStandardMaterial
                  color={isSelected ? '#1a2d54' : '#0F1B33'}
                  metalness={0.3}
                  roughness={0.4}
                />
              </mesh>
              {/* Hand pointing to 25th crest */}
              <mesh position={[0, 0.14, 0.04]} material={isSelected ? materials.aurum25 : materials.polishedBrass}>
                <boxGeometry args={[0.028, 0.28, 0.02]} />
              </mesh>

              {showLabels && (
                <Html position={[0, -0.58, 0.1]} center style={{ pointerEvents: 'none' }}>
                  <div className={`callout-tag ${isSelected || isHovered ? 'is-active' : ''}`}>
                    <span className="callout-dot" />
                    <span className="callout-text">{choice.plateLabel.toUpperCase()}</span>
                  </div>
                </Html>
              )}
            </group>
          )
        })}
      </group>
    </group>
  )
}
