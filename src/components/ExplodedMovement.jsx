import React, { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { createClockMaterials, createGearGeometry } from './ClockPrimitives'
import { SCENE_ANCHORS } from '../utils/cameraSpiral'
import { lerp, scrollState } from '../utils/scrollState'

const MOVEMENT_GEARS = [
  { id: 'sleep', label: 'SLEEP · 7 HRS', teeth: 40, radius: 0.95, pos: [-1.15, 0.55, 0.0], dir: 1 },
  { id: 'work', label: 'WORK · 8 HRS', teeth: 32, radius: 0.76, pos: [0.35, 0.15, 0.35], dir: -1 },
  { id: 'commute', label: 'COMMUTE · 2 HRS', teeth: 22, radius: 0.54, pos: [1.35, 0.72, 0.7], dir: 1 },
  { id: 'chores', label: 'CHORES · 4 HRS', teeth: 24, radius: 0.60, pos: [-0.45, -0.95, 0.55], dir: 1 },
  { id: 'screens', label: 'SCREENS · 3 HRS', teeth: 18, radius: 0.45, pos: [0.88, -0.78, 0.95], dir: -1 },
]

export default function ExplodedMovement({ isMobile, reducedMotion }) {
  const gearRefs = useRef([])
  const [hoveredId, setHoveredId] = useState(null)
  const materials = useMemo(() => createClockMaterials(), [])

  const geometries = useMemo(
    () =>
      MOVEMENT_GEARS.map((g) =>
        createGearGeometry({
          radius: g.radius,
          teeth: g.teeth,
          thickness: 0.06,
          spokes: g.teeth > 28 ? 6 : 5,
          toothDepth: 0.05,
        })
      ),
    []
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const baseOmega = (reducedMotion ? 0 : t * 0.45) + scrollState.scrubTime * 0.5

    MOVEMENT_GEARS.forEach((g, idx) => {
      const mesh = gearRefs.current[idx]
      if (!mesh) return
      // Neighboring gears rotate in opposite directions, speed inversely proportional to tooth count
      mesh.rotation.z = g.dir * baseOmega * (40 / g.teeth)
      const targetZ = g.pos[2] + (hoveredId === g.id ? 0.38 : 0)
      mesh.position.z = lerp(mesh.position.z, targetZ, dt * 8)
    })
  })

  const showCallouts = !isMobile && scrollState.progress >= 0.12 && scrollState.progress <= 0.36

  return (
    <group position={SCENE_ANCHORS.B} scale={isMobile ? 0.72 : 1}>
      {/* Blueprint axis ring */}
      <mesh position={[0, 0, -0.4]} material={materials.patinaBrass}>
        <torusGeometry args={[2.25, 0.014, 12, 72]} />
      </mesh>

      {MOVEMENT_GEARS.map((g, idx) => (
        <group key={g.id} position={[g.pos[0], g.pos[1], 0]}>
          <mesh
            ref={(el) => (gearRefs.current[idx] = el)}
            position={[0, 0, g.pos[2]]}
            geometry={geometries[idx]}
            material={idx % 2 === 0 ? materials.agedBrass : materials.polishedBrass}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHoveredId(g.id)
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              setHoveredId(null)
              document.body.style.cursor = 'auto'
            }}
          />
          {/* Ruby pivot jewel */}
          <mesh position={[0, 0, g.pos[2] + 0.04]} rotation={[Math.PI / 2, 0, 0]} material={materials.rubyJewel}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 16]} />
          </mesh>

          {showCallouts && (
            <Html position={[0, g.radius + 0.18, g.pos[2] + 0.1]} center style={{ pointerEvents: 'none' }}>
              <div className={`callout-tag ${hoveredId === g.id ? 'is-active' : ''}`}>
                <span className="callout-dot" />
                <span className="callout-line" />
                <span className="callout-text">{g.label}</span>
              </div>
            </Html>
          )}
        </group>
      ))}
    </group>
  )
}
