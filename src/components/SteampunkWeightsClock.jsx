import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  createClockMaterials,
  createGearGeometry,
  createRomanDialTexture,
} from './ClockPrimitives'
import { SCENE_ANCHORS } from '../utils/cameraSpiral'
import { lerp } from '../utils/scrollState'

export default function SteampunkWeightsClock({
  isMobile,
  reducedMotion,
  years = 1,
}) {
  const gear1Ref = useRef()
  const gear2Ref = useRef()
  const gear3Ref = useRef()
  const weight1Ref = useRef()
  const weight2Ref = useRef()
  const minHandRef = useRef()
  const hourHandRef = useRef()

  const materials = useMemo(() => createClockMaterials(), [])
  const dialTex = useMemo(
    () =>
      createRomanDialTexture({
        bgHex: '#EADFC8',
        inkHex: '#1B1410',
        accentHex: '#B08A3E',
        includeHalf: true,
        signature: 'CHRONO-WEIGHTS',
      }),
    []
  )

  const geometries = useMemo(() => {
    const g1 = createGearGeometry({ radius: 0.78, teeth: 28, thickness: 0.06, spokes: 6 })
    const g2 = createGearGeometry({ radius: 0.56, teeth: 20, thickness: 0.06, spokes: 5 })
    const g3 = createGearGeometry({ radius: 0.42, teeth: 15, thickness: 0.05, spokes: 4 })
    return { g1, g2, g3 }
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const speedMult = 0.45 + years * 0.28

    if (!reducedMotion) {
      if (gear1Ref.current) gear1Ref.current.rotation.z = t * speedMult
      if (gear2Ref.current) gear2Ref.current.rotation.z = -t * speedMult * (28 / 20)
      if (gear3Ref.current) gear3Ref.current.rotation.z = t * speedMult * (28 / 15)
      if (minHandRef.current && hourHandRef.current) {
        minHandRef.current.rotation.z = -t * speedMult * 0.8
        hourHandRef.current.rotation.z = (-t * speedMult * 0.8) / 12
      }
    }

    // Years slider (1..10) raises the hanging pendulum weights on chains
    const rise = ((years - 1) / 9) * 1.15
    if (weight1Ref.current) {
      weight1Ref.current.position.y = lerp(weight1Ref.current.position.y, -2.55 + rise, dt * 6)
    }
    if (weight2Ref.current) {
      weight2Ref.current.position.y = lerp(weight2Ref.current.position.y, -2.15 + rise * 0.85, dt * 6)
    }
  })

  return (
    <group position={SCENE_ANCHORS.F} scale={isMobile ? 0.65 : 1}>
      {/* Upper Steampunk Gears */}
      <mesh ref={gear1Ref} position={[-0.75, 0.95, -0.15]} geometry={geometries.g1} material={materials.agedBrass} />
      <mesh ref={gear2Ref} position={[0.85, 0.72, -0.15]} geometry={geometries.g2} material={materials.polishedBrass} />
      <mesh ref={gear3Ref} position={[0.78, -0.82, -0.1]} geometry={geometries.g3} material={materials.patinaBrass} />

      {/* Main Steampunk Roman Dial */}
      <group position={[0, 0.15, 0.1]}>
        <mesh material={materials.agedBrass}>
          <torusGeometry args={[1.38, 0.075, 18, 64]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.32, 1.32, 0.06, 64]} />
          <meshStandardMaterial map={dialTex} roughness={0.65} metalness={0.08} />
        </mesh>
        <group ref={hourHandRef} position={[0, 0, 0.05]}>
          <mesh position={[0, 0.28, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.055, 0.6, 0.02]} />
          </mesh>
        </group>
        <group ref={minHandRef} position={[0, 0, 0.065]}>
          <mesh position={[0, 0.45, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.036, 0.97, 0.018]} />
          </mesh>
        </group>
      </group>

      {/* Hanging Pendulum Weights on Chains */}
      <group position={[-0.68, 0, 0]}>
        <mesh position={[0, -1.35, 0]} material={materials.patinaBrass}>
          <cylinderGeometry args={[0.016, 0.016, 2.2, 8]} />
        </mesh>
        <mesh ref={weight1Ref} position={[0, -2.55, 0]} material={materials.agedBrass}>
          <sphereGeometry args={[0.24, 24, 24]} />
        </mesh>
      </group>
      <group position={[-0.22, 0, 0.08]}>
        <mesh position={[0, -1.15, 0]} material={materials.patinaBrass}>
          <cylinderGeometry args={[0.014, 0.014, 1.9, 8]} />
        </mesh>
        <mesh ref={weight2Ref} position={[0, -2.15, 0]} material={materials.polishedBrass}>
          <sphereGeometry args={[0.19, 24, 24]} />
        </mesh>
      </group>
    </group>
  )
}
