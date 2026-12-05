import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { createClockMaterials } from './ClockPrimitives'
import { SCENE_ANCHORS } from '../utils/cameraSpiral'

export default function ConstellationFinale({ isMobile, reducedMotion }) {
  const count = isMobile ? 16 : 25
  const groupRef = useRef()
  const materials = useMemo(() => createClockMaterials(), [])

  const ringClocks = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2
      const r = 3.25 + (i % 2) * 0.45
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r,
        z: ((i % 3) - 1) * 0.35,
        scale: i === 0 ? 0.44 : 0.24 + (i % 3) * 0.05,
        is25: i === 0,
      }
    })
  }, [count])

  useFrame((state) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.15) * 0.04
    }
  })

  return (
    <group position={SCENE_ANCHORS.G} scale={isMobile ? 0.68 : 1}>
      <group ref={groupRef}>
        {/* Echoing Pocket Watch outer constellation ring */}
        <mesh material={materials.agedBrass}>
          <torusGeometry args={[3.25, 0.025, 16, 84]} />
        </mesh>

        {ringClocks.map((c, idx) => (
          <group key={idx} position={[c.x, c.y, c.z]} scale={c.scale}>
            <mesh material={c.is25 ? materials.aurum25 : materials.agedBrass}>
              <torusGeometry args={[1, 0.09, 14, 36]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.94, 0.94, 0.08, 32]} />
              <meshStandardMaterial
                color={c.is25 ? '#1B1410' : '#EADFC8'}
                roughness={0.5}
                metalness={0.2}
              />
            </mesh>
            {/* Every clock's hands point to the 25th hour (12½ crest) */}
            <mesh position={[0, 0.34, 0.07]} material={c.is25 ? materials.aurum25 : materials.darkSteel}>
              <boxGeometry args={[0.07, 0.68, 0.03]} />
            </mesh>
            <mesh position={[0.08, 0.28, 0.08]} rotation={[0, 0, -0.26]} material={c.is25 ? materials.aurum25 : materials.darkSteel}>
              <boxGeometry args={[0.05, 0.56, 0.025]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
