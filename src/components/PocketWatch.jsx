import React, { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import {
  createClockMaterials,
  createGearGeometry,
  createRomanDialTexture,
} from './ClockPrimitives'
import { PHI } from '../utils/goldenRatio'
import { clamp, lerp, scrollState, smoothstep } from '../utils/scrollState'

export default function PocketWatch({
  isMobile,
  reducedMotion,
  forceOpen = false,
}) {
  const rootRef = useRef()
  const lidGroupRef = useRef()
  const dialGroupRef = useRef()
  const hourHandRef = useRef()
  const minuteHandRef = useRef()
  const crownRef = useRef()

  // Meshing gear refs
  const barrelRef = useRef()
  const centerWheelRef = useRef()
  const thirdWheelRef = useRef()
  const escapeWheelRef = useRef()
  const balanceWheelRef = useRef()
  const palletForkRef = useRef()

  const [hoveredPart, setHoveredPart] = useState(null)
  const [crownHover, setCrownHover] = useState(false)
  const crownDragRef = useRef({ active: false, lastY: 0 })

  const materials = useMemo(() => createClockMaterials(), [])
  const dialTexture = useMemo(
    () => createRomanDialTexture({ includeHalf: true, signature: 'XII ½ · 25H' }),
    []
  )
  const cosmosRef = useRef()

  // Extruded toothed gears with golden-ratio stepping
  const geometries = useMemo(() => {
    const barrelGear = createGearGeometry({
      radius: 0.62,
      teeth: 36,
      thickness: 0.06,
      spokes: 6,
      toothDepth: 0.045,
    })
    const centerGear = createGearGeometry({
      radius: 0.62 / PHI, // ~0.383
      teeth: 22,
      thickness: 0.045,
      spokes: 5,
      toothDepth: 0.04,
    })
    const thirdGear = createGearGeometry({
      radius: 0.383 / PHI + 0.05, // ~0.286
      teeth: 16,
      thickness: 0.04,
      spokes: 4,
      toothDepth: 0.036,
    })
    const escapeGear = createGearGeometry({
      radius: 0.22,
      teeth: 15,
      thickness: 0.03,
      spokes: 3,
      toothDepth: 0.045,
    })
    return { barrelGear, centerGear, thirdGear, escapeGear }
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const p = scrollState.progress

    // Open factor: lifts the crystal bezel & Roman dial to reveal the mechanism
    const openProgress = forceOpen
      ? 1
      : smoothstep(0.02, 0.146, p)

    // Root placement: desktop 61.8% / 38.2% split (clock sits on right at +1.15)
    const targetX = isMobile ? 0 : 1.15
    const targetY = isMobile ? 0.72 : 0.0
    const targetScale = isMobile ? 0.66 : 1.05

    if (cosmosRef.current && !reducedMotion) {
      cosmosRef.current.rotation.z = t * 0.08
    }

    if (rootRef.current) {
      rootRef.current.position.x = lerp(rootRef.current.position.x, targetX, dt * 6)
      rootRef.current.position.y = lerp(rootRef.current.position.y, targetY, dt * 6)
      rootRef.current.scale.setScalar(lerp(rootRef.current.scale.x, targetScale, dt * 6))

      const parallaxX = reducedMotion ? 0 : scrollState.pointerY * 0.1
      const parallaxY = reducedMotion ? 0 : scrollState.pointerX * 0.14
      const tiltOpen = openProgress * 0.22

      rootRef.current.rotation.x = lerp(
        rootRef.current.rotation.x,
        parallaxX + tiltOpen + scrollState.dragRotX,
        dt * 5
      )
      rootRef.current.rotation.y = lerp(
        rootRef.current.rotation.y,
        parallaxY - openProgress * 0.25 + scrollState.dragRotY,
        dt * 5
      )
    }

    // Hinged crystal bezel & parchment dial lift up and swing slightly left
    if (lidGroupRef.current) {
      lidGroupRef.current.position.z = lerp(
        lidGroupRef.current.position.z,
        0.16 + openProgress * 0.85,
        dt * 6
      )
      lidGroupRef.current.rotation.y = lerp(
        lidGroupRef.current.rotation.y,
        -openProgress * 0.92,
        dt * 6
      )
      lidGroupRef.current.position.x = lerp(
        lidGroupRef.current.position.x,
        -openProgress * 0.72,
        dt * 6
      )
    }

    if (dialGroupRef.current) {
      dialGroupRef.current.position.z = lerp(
        dialGroupRef.current.position.z,
        0.07 + openProgress * 0.42,
        dt * 6
      )
      dialGroupRef.current.position.y = lerp(
        dialGroupRef.current.position.y,
        openProgress * 0.48,
        dt * 6
      )
      dialGroupRef.current.rotation.x = lerp(
        dialGroupRef.current.rotation.x,
        -openProgress * 0.35,
        dt * 6
      )
    }

    // Mechanical time base (live clock + manual crown scrub)
    const timeDriver = (reducedMotion ? 0 : t * 0.35) + scrollState.scrubTime

    // 1 : 12 gear train ratio for hands
    if (minuteHandRef.current && hourHandRef.current) {
      const minAngle = -timeDriver * 0.5
      minuteHandRef.current.rotation.z = minAngle
      hourHandRef.current.rotation.z = minAngle / 12
    }

    // Meshing gears: opposite directions, speed inversely proportional to tooth count
    // Base speed = omega on 36T barrel
    const baseOmega = timeDriver * 0.4
    if (barrelRef.current) {
      barrelRef.current.rotation.z = baseOmega
      barrelRef.current.position.z = lerp(
        barrelRef.current.position.z,
        hoveredPart === 'barrel' ? 0.14 : -0.02,
        dt * 8
      )
    }
    if (centerWheelRef.current) {
      centerWheelRef.current.rotation.z = -baseOmega * (36 / 22)
      centerWheelRef.current.position.z = lerp(
        centerWheelRef.current.position.z,
        hoveredPart === 'center' ? 0.16 : 0.0,
        dt * 8
      )
    }
    if (thirdWheelRef.current) {
      thirdWheelRef.current.rotation.z = baseOmega * (36 / 16)
      thirdWheelRef.current.position.z = lerp(
        thirdWheelRef.current.position.z,
        hoveredPart === 'third' ? 0.16 : 0.01,
        dt * 8
      )
    }
    if (escapeWheelRef.current) {
      // Discrete escapement impulse tick
      const tickBase = reducedMotion ? 0 : Math.floor(t * 4) / 4
      escapeWheelRef.current.rotation.z =
        -(tickBase * 0.4 + scrollState.scrubTime * 0.5) * (36 / 15)
      escapeWheelRef.current.position.z = lerp(
        escapeWheelRef.current.position.z,
        hoveredPart === 'escapement' ? 0.16 : 0.02,
        dt * 8
      )
    }

    // Oscillating balance wheel & pallet fork (4 Hz beat)
    if (!reducedMotion && balanceWheelRef.current && palletForkRef.current) {
      const osc = Math.sin(t * 14)
      balanceWheelRef.current.rotation.z = osc * 1.15
      palletForkRef.current.rotation.z = Math.sign(osc) * 0.14
    }

    if (crownRef.current) {
      crownRef.current.rotation.y = scrollState.scrubTime * 2.5
    }
  })

  const handleCrownDown = (e) => {
    e.stopPropagation()
    crownDragRef.current = { active: true, lastY: e.clientY }
    document.body.style.cursor = 'ns-resize'
  }

  const handleCrownMove = (e) => {
    if (!crownDragRef.current.active) return
    e.stopPropagation()
    const dy = e.clientY - crownDragRef.current.lastY
    crownDragRef.current.lastY = e.clientY
    scrollState.scrubTime += dy * 0.04
  }

  const handleCrownUp = () => {
    if (crownDragRef.current.active) {
      crownDragRef.current.active = false
      document.body.style.cursor = 'auto'
    }
  }

  const showCallouts = forceOpen || scrollState.progress > 0.04

  return (
    <group
      ref={rootRef}
      onPointerMove={handleCrownMove}
      onPointerUp={handleCrownUp}
    >
      {/* Antique Brass Pocket Watch Case */}
      <group>
        {/* Main back plate */}
        <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]} material={materials.patinaBrass}>
          <cylinderGeometry args={[1.64, 1.56, 0.1, 64]} />
        </mesh>
        {/* Inner movement plate (dark steel + surreal cosmic depth) */}
        <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]} material={materials.darkSteel}>
          <cylinderGeometry args={[1.48, 1.48, 0.04, 64]} />
        </mesh>
        <group ref={cosmosRef} position={[0, 0, -0.055]}>
          <mesh>
            <ringGeometry args={[0.85, 1.42, 48]} />
            <meshBasicMaterial color="#0F1B33" transparent opacity={0.78} />
          </mesh>
          {/* Tiny surrealist orbiting world */}
          <mesh position={[-1.08, -0.58, 0.04]}>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial color="#7FB3C8" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[1.15, -0.45, 0.02]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#FFD27A" emissive="#B08A3E" emissiveIntensity={0.4} roughness={0.3} />
          </mesh>
        </group>
        {/* Outer stepped brass rim */}
        <mesh material={materials.agedBrass}>
          <torusGeometry args={[1.6, 0.09, 24, 72]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} material={materials.polishedBrass}>
          <torusGeometry args={[1.52, 0.035, 16, 72]} />
        </mesh>

        {/* Neck + Fluted Crown + Oval Bow Ring at 12 o'clock */}
        <group position={[0, 1.78, 0]}>
          {/* Pendant neck */}
          <mesh position={[0, -0.06, 0]} material={materials.agedBrass}>
            <cylinderGeometry args={[0.11, 0.14, 0.2, 24]} />
          </mesh>
          {/* Interactive Winding Crown */}
          <mesh
            ref={crownRef}
            position={[0, 0.12, 0]}
            material={crownHover ? materials.polishedBrass : materials.agedBrass}
            onPointerOver={(e) => {
              e.stopPropagation()
              setCrownHover(true)
              document.body.style.cursor = 'ns-resize'
            }}
            onPointerOut={() => {
              setCrownHover(false)
              if (!crownDragRef.current.active) document.body.style.cursor = 'auto'
            }}
            onPointerDown={handleCrownDown}
          >
            <cylinderGeometry args={[0.19, 0.19, 0.14, 24]} />
          </mesh>
          {/* Oval Bow Ring */}
          <mesh position={[0, 0.24, 0]} scale={[1.25, 0.92, 1]} material={materials.agedBrass}>
            <torusGeometry args={[0.28, 0.042, 16, 48]} />
          </mesh>
        </group>
      </group>

      {/* REAL MECHANICAL MOVEMENT */}
      <group>
        {/* Mainspring Barrel */}
        <group
          ref={barrelRef}
          position={[-0.48, 0.36, -0.02]}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHoveredPart('barrel')
          }}
          onPointerOut={() => setHoveredPart(null)}
        >
          <mesh geometry={geometries.barrelGear} material={materials.agedBrass} />
          <mesh position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]} material={materials.patinaBrass}>
            <cylinderGeometry args={[0.42, 0.42, 0.03, 32]} />
          </mesh>
        </group>

        {/* Center Wheel (meshes with barrel) */}
        <mesh
          ref={centerWheelRef}
          position={[0, 0, 0]}
          geometry={geometries.centerGear}
          material={materials.polishedBrass}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHoveredPart('center')
          }}
          onPointerOut={() => setHoveredPart(null)}
        />

        {/* Third Wheel (meshes with center wheel) */}
        <mesh
          ref={thirdWheelRef}
          position={[0.45, -0.35, 0.01]}
          geometry={geometries.thirdGear}
          material={materials.agedBrass}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHoveredPart('third')
          }}
          onPointerOut={() => setHoveredPart(null)}
        />

        {/* Escapement: Escape Wheel + Pallet Fork + Balance Wheel */}
        <group
          position={[0.62, 0.38, 0.02]}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHoveredPart('escapement')
          }}
          onPointerOut={() => setHoveredPart(null)}
        >
          <mesh
            ref={escapeWheelRef}
            position={[-0.12, -0.22, 0]}
            geometry={geometries.escapeGear}
            material={materials.darkSteel}
          />
          {/* Pallet Fork */}
          <group ref={palletForkRef} position={[0.02, -0.06, 0.03]}>
            <mesh material={materials.darkSteel}>
              <boxGeometry args={[0.03, 0.24, 0.015]} />
            </mesh>
          </group>
          {/* Oscillating Balance Wheel */}
          <group ref={balanceWheelRef} position={[0.14, 0.16, 0.04]}>
            <mesh material={materials.polishedBrass}>
              <torusGeometry args={[0.32, 0.024, 12, 48]} />
            </mesh>
            <mesh material={materials.polishedBrass}>
              <boxGeometry args={[0.62, 0.025, 0.015]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.polishedBrass}>
              <boxGeometry args={[0.62, 0.025, 0.015]} />
            </mesh>
            {/* Hairspring coil */}
            <mesh position={[0, 0, 0.015]} material={materials.darkSteel}>
              <torusGeometry args={[0.12, 0.008, 8, 32]} />
            </mesh>
          </group>
        </group>

        {/* Engraved Brass Bridges */}
        <mesh position={[-0.48, 0.36, 0.065]} rotation={[0, 0, -0.45]} material={materials.agedBrass}>
          <boxGeometry args={[0.92, 0.18, 0.025]} />
        </mesh>
        <mesh position={[0.76, 0.54, 0.075]} rotation={[0, 0, 0.55]} material={materials.agedBrass}>
          <boxGeometry args={[0.58, 0.14, 0.022]} />
        </mesh>

        {/* Red Ruby Jewels at key pivots */}
        {[
          [-0.48, 0.36, 0.082],
          [0, 0, 0.045],
          [0.45, -0.35, 0.045],
          [0.76, 0.54, 0.09],
        ].map(([jx, jy, jz], idx) => (
          <mesh key={idx} position={[jx, jy, jz]} rotation={[Math.PI / 2, 0, 0]} material={materials.rubyJewel}>
            <cylinderGeometry args={[0.042, 0.042, 0.02, 20]} />
          </mesh>
        ))}
      </group>

      {/* Lifting Parchment Roman-Numeral Dial + 1:1.618 Hands */}
      <group ref={dialGroupRef} position={[0, 0, 0.07]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.45, 1.45, 0.025, 64]} />
          <meshStandardMaterial map={dialTexture} roughness={0.62} metalness={0.08} />
        </mesh>

        {/* Hour Hand (1) & Minute Hand (1.618) in 1:12 speed ratio */}
        <group ref={hourHandRef} position={[0, 0, 0.03]}>
          <mesh position={[0, 0.32, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.055, 0.68, 0.018]} />
          </mesh>
        </group>
        <group ref={minuteHandRef} position={[0, 0, 0.048]}>
          <mesh position={[0, 0.52, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.036, 1.1, 0.016]} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={materials.polishedBrass}>
          <cylinderGeometry args={[0.065, 0.065, 0.03, 24]} />
        </mesh>
      </group>

      {/* Hinged Brass Bezel & Soft Glass Crystal */}
      <group ref={lidGroupRef} position={[0, 0, 0.16]}>
        <mesh material={materials.polishedBrass}>
          <torusGeometry args={[1.48, 0.048, 16, 64]} />
        </mesh>
        <mesh material={materials.glass}>
          <circleGeometry args={[1.44, 64]} />
        </mesh>
      </group>

      {/* Sutera-style Technical Monospace Callouts */}
      {showCallouts && !isMobile && (
        <>
          <Html position={[-0.78, 0.65, 0.15]} center style={{ pointerEvents: 'none' }}>
            <div className={`callout-tag ${hoveredPart === 'barrel' ? 'is-active' : ''}`}>
              <span className="callout-dot" />
              <span className="callout-line" />
              <span className="callout-text">MAINSPRING · 36T</span>
            </div>
          </Html>
          <Html position={[0.98, 0.72, 0.18]} center style={{ pointerEvents: 'none' }}>
            <div className={`callout-tag ${hoveredPart === 'escapement' ? 'is-active' : ''}`}>
              <span className="callout-dot" />
              <span className="callout-line" />
              <span className="callout-text">BALANCE · 4 HZ</span>
            </div>
          </Html>
        </>
      )}
    </group>
  )
}
