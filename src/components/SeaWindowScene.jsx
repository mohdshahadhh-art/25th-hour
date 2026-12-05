import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { createClockMaterials, createGearGeometry } from './ClockPrimitives'
import { SCENE_ANCHORS } from '../utils/cameraSpiral'
import { lerp, scrollState, smoothstep } from '../utils/scrollState'

function createCloudTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    10,
    size / 2,
    size / 2,
    size / 2
  )
  grad.addColorStop(0, 'rgba(234, 223, 200, 0.52)')
  grad.addColorStop(0.45, 'rgba(127, 179, 200, 0.24)')
  grad.addColorStop(1, 'rgba(127, 179, 200, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const SKY_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SKY_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vec3 midnight = vec3(0.059, 0.106, 0.200);
    vec3 seaGlass = vec3(0.498, 0.702, 0.784);
    vec3 aurum = vec3(1.000, 0.824, 0.478);

    float h = clamp(vUv.y, 0.0, 1.0);
    vec3 sky = mix(seaGlass, midnight, smoothstep(0.08, 0.88, h));

    // Warm Aurum sun glow near the horizon center
    vec2 sunPos = vec2(0.5, 0.16);
    float dist = distance(vUv, sunPos);
    float sunGlow = exp(-dist * 4.5) * (0.75 + 0.05 * sin(uTime * 0.8));
    sky = mix(sky, aurum, clamp(sunGlow, 0.0, 0.85));

    gl_FragColor = vec4(sky, 1.0);
  }
`

const WATER_VERTEX = `
  varying vec2 vUv;
  varying float vWave;
  uniform float uTime;
  uniform float uSimple;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 1.8 + uTime * 0.9) * 0.045;
    float w2 = uSimple > 0.5 ? 0.0 : cos(pos.y * 2.4 - uTime * 0.7) * 0.03;
    pos.z += w1 + w2;
    vWave = w1 + w2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const WATER_FRAGMENT = `
  varying vec2 vUv;
  varying float vWave;
  uniform float uTime;
  void main() {
    vec3 deepSea = vec3(0.059, 0.106, 0.200);
    vec3 seaGlass = vec3(0.36, 0.58, 0.68);
    vec3 aurum = vec3(1.000, 0.824, 0.478);

    float horizonMix = smoothstep(0.0, 1.0, vUv.y);
    vec3 col = mix(deepSea, seaGlass, horizonMix * 0.85 + vWave * 2.0);

    // Shimmering Aurum sun reflection path
    float centerBand = exp(-abs(vUv.x - 0.5) * 9.0);
    float shimmer = 0.5 + 0.5 * sin(vUv.y * 45.0 - uTime * 2.2 + vWave * 20.0);
    col = mix(col, aurum, centerBand * shimmer * 0.58);

    gl_FragColor = vec4(col, 0.95);
  }
`

export default function SeaWindowScene({ isMobile, reducedMotion }) {
  const aurumGearRef = useRef()
  const leftGearRef = useRef()
  const rightGearRef = useRef()
  const aurumLightRef = useRef()
  const cloudRefs = useRef([])

  const materials = useMemo(() => createClockMaterials(), [])
  const cloudTex = useMemo(() => createCloudTexture(), [])

  const geometries = useMemo(() => {
    const aurumGear = createGearGeometry({
      radius: 0.48,
      teeth: 25,
      thickness: 0.07,
      spokes: 5,
      toothDepth: 0.045,
    })
    const sideGear = createGearGeometry({
      radius: 0.55,
      teeth: 24,
      thickness: 0.05,
      spokes: 5,
      toothDepth: 0.045,
    })
    return { aurumGear, sideGear }
  }, [])

  const skyUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const waterUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSimple: { value: isMobile ? 1 : 0 } }),
    [isMobile]
  )

  const clouds = useMemo(
    () => [
      { x: -1.8, y: 1.4, z: -2.6, s: 2.2, speed: 0.06 },
      { x: 0.8, y: 1.7, z: -2.9, s: 2.6, speed: 0.045 },
      { x: 2.2, y: 1.1, z: -2.4, s: 1.9, speed: 0.055 },
    ],
    []
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const p = scrollState.progress

    // Drop-in progress around the 61.8% reveal milestone
    const dropIn = reducedMotion ? 1 : smoothstep(0.56, 0.72, p)

    skyUniforms.uTime.value = reducedMotion ? 0 : t
    waterUniforms.uTime.value = reducedMotion ? 0 : t

    // Aurum 25th gear drops in and meshes calmly between the two side gears
    if (aurumGearRef.current) {
      const targetY = lerp(2.6, -1.65, dropIn)
      aurumGearRef.current.position.y = lerp(
        aurumGearRef.current.position.y,
        targetY,
        dt * 6
      )
      if (!reducedMotion) {
        aurumGearRef.current.rotation.z = t * 0.25
      }
    }
    if (leftGearRef.current && !reducedMotion) {
      leftGearRef.current.rotation.z = -t * 0.25 * (25 / 24)
    }
    if (rightGearRef.current && !reducedMotion) {
      rightGearRef.current.rotation.z = -t * 0.25 * (25 / 24)
    }

    if (aurumLightRef.current) {
      aurumLightRef.current.intensity = 1.2 + dropIn * 2.2
    }

    // Drift soft cloud sprites
    if (!reducedMotion) {
      clouds.forEach((c, idx) => {
        const sp = cloudRefs.current[idx]
        if (!sp) return
        sp.position.x = ((c.x + t * c.speed + 3.5) % 7) - 3.5
      })
    }
  })

  // 12 Roman tick blocks around the giant sea window frame
  const windowTicks = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2
      return {
        x: Math.cos(a) * 3.15,
        y: Math.sin(a) * 3.15,
        rot: a + Math.PI / 2,
        isTop: i === 0,
      }
    })
  }, [])

  return (
    <group position={SCENE_ANCHORS.D} scale={isMobile ? 0.72 : 1}>
      {/* Sky Shader Backdrop */}
      <mesh position={[0, 1.1, -3.5]}>
        <planeGeometry args={[14, 8]} />
        <shaderMaterial
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          uniforms={skyUniforms}
        />
      </mesh>

      {/* Soft Cloud Sprites */}
      {clouds.map((c, idx) => (
        <sprite
          key={idx}
          ref={(el) => (cloudRefs.current[idx] = el)}
          position={[c.x, c.y, c.z]}
          scale={[c.s * 1.8, c.s * 0.9, 1]}
        >
          <spriteMaterial map={cloudTex} transparent depthWrite={false} />
        </sprite>
      ))}

      {/* Calm Sea Water Shader */}
      <mesh position={[0, -1.65, -1.4]} rotation={[-Math.PI / 2.25, 0, 0]}>
        <planeGeometry args={[14, 6, isMobile ? 16 : 36, isMobile ? 16 : 36]} />
        <shaderMaterial
          vertexShader={WATER_VERTEX}
          fragmentShader={WATER_FRAGMENT}
          uniforms={waterUniforms}
          transparent
        />
      </mesh>

      {/* Shore Ledge + Small Table & Chair */}
      <group position={[1.15, -1.55, -0.2]}>
        {/* Shore rock / sand shelf */}
        <mesh position={[0, -0.22, 0]} material={materials.patinaBrass}>
          <cylinderGeometry args={[1.35, 1.65, 0.3, 24]} />
        </mesh>
        {/* Minimalist Bistro Table */}
        <mesh position={[-0.18, 0.16, 0]} material={materials.darkSteel}>
          <cylinderGeometry args={[0.24, 0.24, 0.03, 20]} />
        </mesh>
        <mesh position={[-0.18, 0.02, 0]} material={materials.darkSteel}>
          <cylinderGeometry args={[0.025, 0.025, 0.28, 12]} />
        </mesh>
        {/* Steaming cup catching Aurum light */}
        <mesh position={[-0.14, 0.21, 0.04]} material={materials.aurum25}>
          <cylinderGeometry args={[0.035, 0.028, 0.06, 12]} />
        </mesh>
        {/* Small Chair facing the sea */}
        <group position={[0.22, 0.02, 0.08]} rotation={[0, -0.5, 0]}>
          <mesh position={[0, 0.07, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.18, 0.025, 0.18]} />
          </mesh>
          <mesh position={[0.08, 0.19, 0]} material={materials.darkSteel}>
            <boxGeometry args={[0.025, 0.24, 0.18]} />
          </mesh>
          <mesh position={[-0.07, -0.02, -0.07]} material={materials.darkSteel}>
            <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
          </mesh>
          <mesh position={[0.07, -0.02, 0.07]} material={materials.darkSteel}>
            <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
          </mesh>
        </group>
      </group>

      {/* Enormous Roman-Numeral Clock Window Frame */}
      <group position={[0, 0, 0.35]}>
        <mesh material={materials.agedBrass}>
          <torusGeometry args={[3.45, 0.14, 24, 84]} />
        </mesh>
        <mesh material={materials.polishedBrass}>
          <torusGeometry args={[2.95, 0.045, 16, 84]} />
        </mesh>

        {windowTicks.map((tick, idx) => (
          <mesh
            key={idx}
            position={[tick.x, tick.y, 0.04]}
            rotation={[0, 0, tick.rot]}
            material={tick.isTop ? materials.aurum25 : materials.agedBrass}
          >
            <boxGeometry args={[tick.isTop ? 0.14 : 0.08, tick.isTop ? 0.38 : 0.26, 0.06]} />
          </mesh>
        ))}

        {/* Serene 25th Numeral Crest */}
        <Html position={[0, 2.65, 0.1]} center style={{ pointerEvents: 'none' }}>
          <span className="window-xxv">XXV</span>
        </Html>
      </group>

      {/* Lower Foreground: 25th Aurum Gear Drops In & Re-meshes */}
      <group position={[-0.95, 0, 0.85]}>
        <mesh
          ref={leftGearRef}
          position={[-0.95, -1.65, 0]}
          geometry={geometries.sideGear}
          material={materials.agedBrass}
        />
        <mesh
          ref={aurumGearRef}
          position={[0, -1.65, 0.04]}
          geometry={geometries.aurumGear}
          material={materials.aurum25}
        />
        <mesh
          ref={rightGearRef}
          position={[0.95, -1.65, 0]}
          geometry={geometries.sideGear}
          material={materials.agedBrass}
        />
        <pointLight
          ref={aurumLightRef}
          position={[0, -1.65, 0.6]}
          color="#FFD27A"
          intensity={2.4}
          distance={8}
        />
      </group>
    </group>
  )
}
