import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { createClockMaterials, createRomanDialTexture } from './ClockPrimitives'
import { SCENE_ANCHORS } from '../utils/cameraSpiral'

export default function CrowdOfClocks({ isMobile, reducedMotion }) {
  const count = isMobile ? 75 : 170
  const bodyInstRef = useRef()
  const handInstRef = useRef()
  const bigHourRef = useRef()
  const bigMinRef = useRef()

  const materials = useMemo(() => createClockMaterials(), [])
  const oxbloodDialTex = useMemo(
    () =>
      createRomanDialTexture({
        bgHex: '#5C1A1B',
        inkHex: '#EADFC8',
        accentHex: '#B08A3E',
        centerBgHex: '#EADFC8',
        includeHalf: false,
        signature: '1880',
      }),
    []
  )

  // Spiral cloud transforms for instanced clocks
  const cloudData = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const a = i * 0.42
      const r = 1.9 + (i / count) * 4.4
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.72,
        z: -1.2 - (i % 7) * 0.75,
        scale: 0.16 + (i % 5) * 0.045,
        speed: 1.5 + (i % 9) * 0.65,
        phase: i * 1.1,
        tiltX: ((i % 5) - 2) * 0.12,
        tiltY: ((i % 3) - 1) * 0.15,
      }
    })
  }, [count])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    // Racing hands on the foreground 1880 Oxblood Wall Clock
    if (!reducedMotion && bigMinRef.current && bigHourRef.current) {
      bigMinRef.current.rotation.z = -t * 2.4
      bigHourRef.current.rotation.z = -t * 0.2
    }

    // Update instanced clock bodies & out-of-sync hands
    if (bodyInstRef.current && handInstRef.current) {
      for (let i = 0; i < count; i++) {
        const d = cloudData[i]
        dummy.position.set(d.x, d.y, d.z)
        dummy.rotation.set(d.tiltX, d.tiltY, 0)
        dummy.scale.setScalar(d.scale)
        dummy.updateMatrix()
        bodyInstRef.current.setMatrixAt(i, dummy.matrix)

        const handSpin = reducedMotion ? d.phase : -(t * d.speed + d.phase)
        dummy.rotation.set(d.tiltX, d.tiltY, handSpin)
        dummy.position.set(d.x, d.y, d.z + 0.04 * d.scale)
        dummy.updateMatrix()
        handInstRef.current.setMatrixAt(i, dummy.matrix)
      }
      bodyInstRef.current.instanceMatrix.needsUpdate = true
      handInstRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group position={SCENE_ANCHORS.C} scale={isMobile ? 0.7 : 1}>
      {/* Foreground 1880 Oxblood Wall Clock */}
      <group position={[0, 0, 0.2]}>
        <mesh material={materials.patinaBrass}>
          <torusGeometry args={[1.65, 0.085, 20, 64]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.08, 64]} />
          <meshStandardMaterial map={oxbloodDialTex} roughness={0.65} metalness={0.1} />
        </mesh>

        {/* Racing 1:12 hands */}
        <group ref={bigHourRef} position={[0, 0, 0.06]}>
          <mesh position={[0, 0.34, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.06, 0.72, 0.02]} />
          </mesh>
        </group>
        <group ref={bigMinRef} position={[0, 0, 0.08]}>
          <mesh position={[0, 0.54, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.038, 1.15, 0.018]} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]} material={materials.agedBrass}>
          <cylinderGeometry args={[0.07, 0.07, 0.03, 20]} />
        </mesh>
      </group>

      {/* Instanced spiral cloud of tiny out-of-sync clocks */}
      <instancedMesh ref={bodyInstRef} args={[null, null, count]}>
        <cylinderGeometry args={[1, 1, 0.14, 24]} />
        <meshStandardMaterial color="#B08A3E" metalness={0.75} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={handInstRef} args={[null, null, count]}>
        <boxGeometry args={[0.12, 0.85, 0.06]} />
        <meshStandardMaterial color="#1B1410" metalness={0.6} roughness={0.4} />
      </instancedMesh>
    </group>
  )
}
