import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import { HOURS_24 } from '../data/storyData'
import { clamp, lerp, scrollState, smoothstep } from '../utils/scrollState'

// Optional GLB wrapper if user drops /public/models/clock.glb later
function OptionalGlbClock({ url }) {
  const gltf = useGLTF(url)
  return <primitive object={gltf.scene} />
}

export default function Clock3D({
  isMobile,
  reducedMotion,
  hoveredPlate,
  setHoveredPlate,
  onClick25th,
  selectedChoice,
  years,
  activeSqueezeIndex,
}) {
  const [hasCustomGlb, setHasCustomGlb] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/models/clock.glb', { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || ''
        if (active && res.ok && !ct.includes('text/html')) {
          setHasCustomGlb(true)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const rootRef = useRef()
  const dialGroupRef = useRef()
  const bezelRef = useRef()
  const gearRingRef = useRef()
  const glassRef = useRef()
  const handsGroupRef = useRef()
  const minuteHandRef = useRef()
  const hourHandRef = useRef()
  const platesRef = useRef([])
  const plate25Ref = useRef()
  const burstRingRef = useRef()
  const burstLightRef = useRef()

  const introRef = useRef(reducedMotion ? 1 : 0)
  const wasInsertedRef = useRef(false)
  const burstTimerRef = useRef(0)

  // Shared materials for performance and cohesive luxury finish
  const materials = useMemo(() => {
    const brass = new THREE.MeshStandardMaterial({
      color: '#c29855',
      metalness: 0.88,
      roughness: 0.28,
    })
    const darkMetal = new THREE.MeshStandardMaterial({
      color: '#23150e',
      metalness: 0.82,
      roughness: 0.42,
    })
    const dialFace = new THREE.MeshStandardMaterial({
      color: '#2e1d13',
      metalness: 0.55,
      roughness: 0.5,
    })
    const normalPlate = new THREE.MeshStandardMaterial({
      color: '#6e7e85', // muted Cadet gray
      metalness: 0.65,
      roughness: 0.35,
    })
    const activePlate = new THREE.MeshStandardMaterial({
      color: '#8B9EA5', // bright Cadet gray
      metalness: 0.72,
      roughness: 0.25,
      emissive: new THREE.Color('#8B9EA5'),
      emissiveIntensity: 0.22,
    })
    const yearFillPlate = new THREE.MeshStandardMaterial({
      color: '#b58d4a',
      metalness: 0.82,
      roughness: 0.24,
      emissive: new THREE.Color('#8a6224'),
      emissiveIntensity: 0.35,
    })
    const gold25 = new THREE.MeshStandardMaterial({
      color: '#CC9E4C',
      metalness: 0.9,
      roughness: 0.18,
      emissive: new THREE.Color('#CC9E4C'),
      emissiveIntensity: 1.55, // > 1.0 so ONLY 25th plate triggers selective bloom
      toneMapped: false,
    })
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#e8dcc8',
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      metalness: 0.05,
      reflectivity: 0.9,
      depthWrite: false,
    })
    const burstMat = new THREE.MeshBasicMaterial({
      color: '#CC9E4C',
      transparent: true,
      opacity: 0,
      toneMapped: false,
    })
    return {
      brass,
      darkMetal,
      dialFace,
      normalPlate,
      activePlate,
      yearFillPlate,
      gold25,
      glass,
      burstMat,
    }
  }, [])

  // Gear teeth positions
  const gearTeeth = useMemo(() => {
    const count = 36
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2
      return { angle: a, x: Math.cos(a) * 1.48, y: Math.sin(a) * 1.48 }
    })
  }, [])

  // Random-but-deterministic fly-in offsets for opening assembly
  const introOffsets = useMemo(() => {
    return HOURS_24.map((_, i) => {
      const a = (i / 24) * Math.PI * 2
      return {
        x: Math.cos(a) * (1.2 + (i % 3) * 0.5),
        y: Math.sin(a) * (1.2 + (i % 3) * 0.5),
        z: ((i % 5) - 2) * 1.1 + 1.8,
        rot: ((i % 4) - 1.5) * 0.6,
      }
    })
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const p = scrollState.progress

    // 1. Opening assembly animation
    if (!reducedMotion && introRef.current < 1) {
      introRef.current = Math.min(1, introRef.current + dt * 0.62)
    }
    const introEase = 1 - Math.pow(1 - introRef.current, 3)

    // 2. Scroll choreography targets
    // Desktop positions clock to the right on opening, centered for reveal & finale
    const desktopX = (() => {
      if (p < 0.24) return lerp(1.25, 1.15, p / 0.24)
      if (p < 0.42) return lerp(1.15, 0.0, smoothstep(0.24, 0.42, p))
      if (p < 0.6) return lerp(0.0, -1.2, smoothstep(0.42, 0.6, p))
      if (p < 0.85) return lerp(-1.2, 0.95, smoothstep(0.6, 0.85, p))
      return lerp(0.95, 0.0, smoothstep(0.85, 0.96, p))
    })()

    const targetX = isMobile ? 0 : desktopX
    const targetY = isMobile
      ? lerp(0.88, 0.25, smoothstep(0.0, 0.95, p))
      : lerp(0.05, 0.0, smoothstep(0.0, 0.95, p))

    const baseScale = isMobile ? 0.64 : 1.0
    const chapterScale =
      p > 0.86
        ? lerp(1.0, isMobile ? 0.92 : 1.08, smoothstep(0.86, 0.98, p))
        : 1.0

    // Exploded view factor: peaks in Chapter 5-6 (0.58 to 0.80) then reassembles cleanly
    const explodeUp = smoothstep(0.56, 0.66, p)
    const explodeDown = 1 - smoothstep(0.75, 0.86, p)
    const explode = reducedMotion ? 0 : explodeUp * explodeDown

    // 25th hour insertion progress (0.28 -> 0.40)
    const insert25 = reducedMotion
      ? p >= 0.26
        ? 1
        : 0
      : smoothstep(0.27, 0.38, p)

    // Trigger warm light burst & pulse when 25th plate clicks shut
    if (insert25 > 0.94 && !wasInsertedRef.current) {
      wasInsertedRef.current = true
      burstTimerRef.current = 1.0
    } else if (insert25 < 0.5) {
      wasInsertedRef.current = false
    }

    if (burstTimerRef.current > 0) {
      burstTimerRef.current = Math.max(0, burstTimerRef.current - dt * 1.15)
    }
    scrollState.burstAmount = burstTimerRef.current

    // Root transform: scroll placement + drag rotation + subtle cursor parallax
    if (rootRef.current) {
      rootRef.current.position.x = lerp(rootRef.current.position.x, targetX, dt * 5.5)
      rootRef.current.position.y = lerp(rootRef.current.position.y, targetY, dt * 5.5)
      const s = baseScale * chapterScale * lerp(0.82, 1.0, introEase)
      rootRef.current.scale.setScalar(lerp(rootRef.current.scale.x, s, dt * 6))

      // Subtle scroll tilt + drag rotation + parallax
      const scrollRotY =
        Math.sin(p * Math.PI * 2) * 0.25 +
        smoothstep(0.7, 0.88, p) * 0.45 * (1 - smoothstep(0.88, 0.98, p))
      const scrollRotX = explode * 0.28 + Math.sin(p * Math.PI) * 0.12

      const parallaxX = reducedMotion ? 0 : scrollState.pointerY * 0.12
      const parallaxY = reducedMotion ? 0 : scrollState.pointerX * 0.16

      // Gentle damping on drag when not actively dragging
      if (!scrollState.isDragging) {
        scrollState.dragRotX = lerp(scrollState.dragRotX, 0, dt * 0.6)
      }

      rootRef.current.rotation.x = lerp(
        rootRef.current.rotation.x,
        scrollRotX + parallaxX + scrollState.dragRotX,
        dt * 5
      )
      rootRef.current.rotation.y = lerp(
        rootRef.current.rotation.y,
        scrollRotY + parallaxY + scrollState.dragRotY,
        dt * 5
      )
    }

    // Exploded view layer separation
    if (dialGroupRef.current) {
      dialGroupRef.current.position.z = lerp(
        dialGroupRef.current.position.z,
        (1 - introEase) * -1.4 - explode * 0.75,
        dt * 6
      )
    }
    if (gearRingRef.current) {
      gearRingRef.current.position.z = lerp(
        gearRingRef.current.position.z,
        (1 - introEase) * -0.8 - explode * 0.35,
        dt * 6
      )
      gearRingRef.current.rotation.z = reducedMotion ? 0 : t * 0.08
    }
    if (bezelRef.current) {
      bezelRef.current.position.z = lerp(
        bezelRef.current.position.z,
        (1 - introEase) * 1.8 + explode * 0.65,
        dt * 6
      )
    }
    if (handsGroupRef.current) {
      handsGroupRef.current.position.z = lerp(
        handsGroupRef.current.position.z,
        0.16 + (1 - introEase) * 2.4 + explode * 1.15,
        dt * 6
      )
    }
    if (glassRef.current) {
      glassRef.current.position.z = lerp(
        glassRef.current.position.z,
        0.25 + (1 - introEase) * 3.1 + explode * 1.65,
        dt * 6
      )
    }

    // Ticking hands
    if (!reducedMotion && minuteHandRef.current && hourHandRef.current) {
      const tickSecond = Math.floor(t) + Math.pow(t % 1, 6) * 0.15
      minuteHandRef.current.rotation.z = -tickSecond * ((Math.PI * 2) / 60)
      hourHandRef.current.rotation.z = -t * 0.04 - p * Math.PI * 0.8
    }

    // 24 Hour Plates: angular shift to make room for 25th plate + hover lift + explode
    const count = lerp(24, 25, insert25)
    const radius = 1.92 + explode * 0.38
    const squeezeProgress = clamp((p - 0.12) / 0.16, 0, 1)
    const yearsRatio = clamp(years / 10, 0, 1)
    const filledPlateCount = Math.round(yearsRatio * 24)

    for (let i = 0; i < 24; i++) {
      const mesh = platesRef.current[i]
      if (!mesh) continue

      // Angle starts just past 12 o'clock (top = PI/2) so the gap opens cleanly at 12 o'clock
      const step = (Math.PI * 2) / count
      const baseAngle = Math.PI / 2 - (i + 1) * step
      const offset = introOffsets[i]

      const isHovered = hoveredPlate === i
      const hoverLift = isHovered ? 0.28 : 0

      const tx =
        Math.cos(baseAngle) * (radius + hoverLift * 0.5) +
        (1 - introEase) * offset.x
      const ty =
        Math.sin(baseAngle) * (radius + hoverLift * 0.5) +
        (1 - introEase) * offset.y
      const tz =
        0.04 +
        hoverLift +
        (1 - introEase) * offset.z +
        explode * (0.25 + (i % 3) * 0.22)

      mesh.position.x = lerp(mesh.position.x, tx, dt * 8)
      mesh.position.y = lerp(mesh.position.y, ty, dt * 8)
      mesh.position.z = lerp(mesh.position.z, tz, dt * 8)
      mesh.rotation.z = baseAngle - Math.PI / 2 + (1 - introEase) * offset.rot

      // Material state: squeeze highlight OR years accumulation highlight
      const hourCat = HOURS_24[i].category
      const squeezeMap = ['sleep', 'work', 'commute', 'chores', 'screens']
      const catIndex = squeezeMap.indexOf(hourCat)
      const isSqueezeLit =
        p > 0.11 &&
        p < 0.3 &&
        (activeSqueezeIndex === catIndex ||
          squeezeProgress > i / 24)
      const isYearLit = p >= 0.55 && p <= 0.76 && i < filledPlateCount

      if (isHovered || isSqueezeLit) {
        mesh.material = materials.activePlate
      } else if (isYearLit) {
        mesh.material = materials.yearFillPlate
      } else {
        mesh.material = materials.normalPlate
      }
    }

    // 25th Plate (at 12 o'clock: angle = PI/2)
    if (plate25Ref.current) {
      const isHovered25 = hoveredPlate === 24
      const hoverLift25 = isHovered25 ? 0.34 : 0
      const dropY = lerp(3.4, radius, insert25)
      const dropZ = lerp(1.5, 0.06, insert25) + hoverLift25 + explode * 0.55

      plate25Ref.current.position.x = 0
      plate25Ref.current.position.y = lerp(plate25Ref.current.position.y, dropY, dt * 8)
      plate25Ref.current.position.z = lerp(plate25Ref.current.position.z, dropZ, dt * 8)
      plate25Ref.current.visible = insert25 > 0.02

      const pulseScale =
        1 +
        burstTimerRef.current * 0.28 +
        (isHovered25 ? 0.1 : 0) +
        (reducedMotion ? 0 : Math.sin(t * 2.4) * 0.025)
      plate25Ref.current.scale.setScalar(pulseScale)

      materials.gold25.emissiveIntensity =
        1.45 + burstTimerRef.current * 2.2 + (isHovered25 ? 0.8 : 0)
    }

    // Burst halo ring & warm point light
    if (burstRingRef.current) {
      const b = burstTimerRef.current
      if (b > 0.01) {
        burstRingRef.current.visible = true
        const ringScale = 1 + (1 - b) * 2.6
        burstRingRef.current.scale.setScalar(ringScale)
        materials.burstMat.opacity = b * 0.55
      } else {
        burstRingRef.current.visible = false
      }
    }
    if (burstLightRef.current) {
      burstLightRef.current.intensity = 1.5 + burstTimerRef.current * 6.0
    }
  })

  if (hasCustomGlb) {
    return (
      <group ref={rootRef}>
        <OptionalGlbClock url="/models/clock.glb" />
      </group>
    )
  }

  const hoveredInfo =
    hoveredPlate === 24
      ? {
          time: '25:00',
          label: selectedChoice ? selectedChoice.plateLabel : 'Your 25th Hour',
          is25th: true,
        }
      : hoveredPlate !== null && HOURS_24[hoveredPlate]
      ? HOURS_24[hoveredPlate]
      : null

  return (
    <group ref={rootRef}>
      {/* Brass & dark-metal dial base */}
      <group ref={dialGroupRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.darkMetal}>
          <cylinderGeometry args={[1.55, 1.62, 0.16, 48]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={materials.dialFace}>
          <cylinderGeometry args={[1.38, 1.38, 0.08, 48]} />
        </mesh>
        {/* Glowing center core */}
        <mesh position={[0, 0, 0.1]} material={materials.brass}>
          <torusGeometry args={[0.32, 0.035, 16, 48]} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <circleGeometry args={[0.28, 32]} />
          <meshStandardMaterial
            color="#6B2717"
            emissive="#CC9E4C"
            emissiveIntensity={0.45}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Gear ring */}
      <group ref={gearRingRef}>
        <mesh material={materials.brass}>
          <torusGeometry args={[1.45, 0.03, 12, 64]} />
        </mesh>
        {gearTeeth.map((tooth, idx) => (
          <mesh
            key={idx}
            position={[tooth.x, tooth.y, 0]}
            rotation={[0, 0, tooth.angle]}
            material={materials.brass}
          >
            <boxGeometry args={[0.08, 0.04, 0.05]} />
          </mesh>
        ))}
      </group>

      {/* Outer luxury brass bezel */}
      <group ref={bezelRef}>
        <mesh material={materials.brass}>
          <torusGeometry args={[2.22, 0.075, 24, 72]} />
        </mesh>
        <mesh position={[0, 0, -0.04]} material={materials.darkMetal}>
          <torusGeometry args={[2.3, 0.04, 16, 72]} />
        </mesh>
      </group>

      {/* 24 Hour Plates */}
      {HOURS_24.map((hour, i) => (
        <mesh
          key={hour.index}
          ref={(el) => (platesRef.current[i] = el)}
          material={materials.normalPlate}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHoveredPlate(i)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHoveredPlate((prev) => (prev === i ? null : prev))
            document.body.style.cursor = 'auto'
          }}
        >
          <boxGeometry args={[0.26, 0.42, 0.09]} />
        </mesh>
      ))}

      {/* 25th Hour Gold Plate (ONLY glowing gold element) */}
      <group
        ref={plate25Ref}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHoveredPlate(24)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHoveredPlate((prev) => (prev === 24 ? null : prev))
          document.body.style.cursor = 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation()
          onClick25th?.()
        }}
      >
        <mesh material={materials.gold25}>
          <boxGeometry args={[0.29, 0.48, 0.11]} />
        </mesh>
        <pointLight
          ref={burstLightRef}
          color="#CC9E4C"
          intensity={1.5}
          distance={5}
          decay={2}
        />
      </group>

      {/* Expanding light burst ring on 25th plate lock-in */}
      <mesh ref={burstRingRef} position={[0, 1.92, 0.12]} material={materials.burstMat} visible={false}>
        <ringGeometry args={[0.26, 0.34, 48]} />
      </mesh>

      {/* Hands */}
      <group ref={handsGroupRef}>
        <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]} material={materials.brass}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 24]} />
        </mesh>
        <group ref={hourHandRef}>
          <mesh position={[0, 0.42, 0]} material={materials.brass}>
            <boxGeometry args={[0.055, 0.88, 0.025]} />
          </mesh>
        </group>
        <group ref={minuteHandRef}>
          <mesh position={[0, 0.62, 0.03]} material={materials.brass}>
            <boxGeometry args={[0.032, 1.28, 0.02]} />
          </mesh>
        </group>
      </group>

      {/* Soft glass crystal */}
      <mesh ref={glassRef} material={materials.glass}>
        <circleGeometry args={[2.18, 64]} />
      </mesh>

      {/* Floating hover label */}
      {hoveredInfo && (
        <Html
          position={[0, hoveredInfo.is25th ? 2.62 : -2.55, 0.3]}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div className={`plate-tooltip ${hoveredInfo.is25th ? 'is-gold' : ''}`}>
            <span className="plate-tooltip-time">{hoveredInfo.time}</span>
            <span className="plate-tooltip-label">{hoveredInfo.label}</span>
            {hoveredInfo.is25th && (
              <span className="plate-tooltip-hint">Click to choose</span>
            )}
          </div>
        </Html>
      )}
    </group>
  )
}
