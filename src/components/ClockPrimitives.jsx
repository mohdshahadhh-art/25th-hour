import * as THREE from 'three'

/**
 * Creates an extruded toothed gear geometry with spoke cutouts.
 * Reusable across pocket watch, exploded movement, and steampunk clock.
 */
export function createGearGeometry({
  radius = 0.5,
  teeth = 24,
  thickness = 0.04,
  spokes = 5,
  toothDepth = 0.055,
} = {}) {
  const shape = new THREE.Shape()
  const innerR = radius - toothDepth
  const step = (Math.PI * 2) / teeth

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    const a1 = a0 + step * 0.2
    const a2 = a0 + step * 0.35
    const a3 = a0 + step * 0.65
    const a4 = a0 + step * 0.8

    const p0x = Math.cos(a0) * innerR
    const p0y = Math.sin(a0) * innerR
    if (i === 0) shape.moveTo(p0x, p0y)
    else shape.lineTo(p0x, p0y)

    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR)
    shape.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius)
    shape.lineTo(Math.cos(a3) * radius, Math.sin(a3) * radius)
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR)
  }
  shape.closePath()

  // Center arbor hole
  const arbor = new THREE.Path()
  arbor.absarc(0, 0, Math.max(0.03, radius * 0.14), 0, Math.PI * 2, true)
  shape.holes.push(arbor)

  // Spoke cutouts for larger gears
  if (spokes >= 3 && radius > 0.18) {
    const holeInner = radius * 0.28
    const holeOuter = innerR * 0.78
    const spokeStep = (Math.PI * 2) / spokes
    const pad = 0.12

    for (let s = 0; s < spokes; s++) {
      const startA = s * spokeStep + pad
      const endA = (s + 1) * spokeStep - pad
      if (endA <= startA) continue

      const hole = new THREE.Path()
      hole.moveTo(Math.cos(startA) * holeInner, Math.sin(startA) * holeInner)
      hole.absarc(0, 0, holeOuter, startA, endA, false)
      hole.lineTo(Math.cos(endA) * holeInner, Math.sin(endA) * holeInner)
      hole.absarc(0, 0, holeInner, endA, startA, true)
      shape.holes.push(hole)
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 16,
  })
  geo.center()
  return geo
}

/**
 * Generates an aged parchment Roman-numeral dial CanvasTexture.
 */
export function createRomanDialTexture({
  bgHex = '#EADFC8',
  inkHex = '#1B1410',
  accentHex = '#B08A3E',
  centerBgHex = null,
  includeHalf = true,
  include25 = false,
  signature = 'CHRONOMÈTRE XXV',
} = {}) {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const cx = size / 2
  const cy = size / 2

  // Base with subtle radial patina
  const grad = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.5)
  grad.addColorStop(0, bgHex)
  grad.addColorStop(0.78, bgHex)
  grad.addColorStop(1, centerBgHex ? '#330c0d' : '#cbb997')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Optional inner medallion (e.g., parchment center on 1880 Oxblood clock)
  if (centerBgHex) {
    ctx.fillStyle = centerBgHex
    ctx.beginPath()
    ctx.arc(cx, cy, size * 0.25, 0, Math.PI * 2)
    ctx.fill()
  }

  // Subtle vintage speckling
  ctx.fillStyle = 'rgba(27, 20, 16, 0.03)'
  for (let i = 0; i < 450; i++) {
    const rx = ((i * 73) % size)
    const ry = ((i * 137) % size)
    ctx.fillRect(rx, ry, 2, 2)
  }

  // Outer & inner railway minute tracks
  ctx.strokeStyle = inkHex
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.455, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.425, 0, Math.PI * 2)
  ctx.stroke()

  // 60 minute ticks
  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2 - Math.PI / 2
    const isHour = m % 5 === 0
    const r0 = size * (isHour ? 0.425 : 0.432)
    const r1 = size * 0.455
    ctx.lineWidth = isHour ? 4 : 1.5
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0)
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
    ctx.stroke()
  }

  // Inner brass chapter ring
  ctx.strokeStyle = accentHex
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.25, 0, Math.PI * 2)
  ctx.stroke()

  // Roman numerals (traditional horological IIII)
  const numerals = [
    'XII',
    'I',
    'II',
    'III',
    'IIII',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
  ]

  ctx.fillStyle = inkHex
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 68px "Bodoni Moda", Georgia, serif'

  numerals.forEach((num, idx) => {
    const a = (idx / 12) * Math.PI * 2 - Math.PI / 2
    const r = size * 0.34
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r

    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a + Math.PI / 2)
    ctx.fillText(num, 0, 0)
    ctx.restore()
  })

  if (includeHalf) {
    // 12½ surrealist marker: two 12.5h cycles = 25 hours
    const halfAngle = (0.5 / 12) * Math.PI * 2 - Math.PI / 2
    const hr = size * 0.34
    const hx = cx + Math.cos(halfAngle) * hr
    const hy = cy + Math.sin(halfAngle) * hr
    ctx.save()
    ctx.translate(hx, hy)
    ctx.rotate(halfAngle + Math.PI / 2)
    ctx.fillStyle = '#B08A3E'
    ctx.font = '700 40px "Bodoni Moda", Georgia, serif'
    ctx.fillText('½', 0, 0)
    ctx.restore()
  }

  if (include25) {
    ctx.fillStyle = '#FFD27A'
    ctx.font = '700 44px "Bodoni Moda", Georgia, serif'
    ctx.fillText('XXV', cx, cy - size * 0.14)
  }

  // Subtle dial signature
  ctx.fillStyle = centerBgHex ? '#1B1410' : inkHex
  ctx.globalAlpha = 0.72
  ctx.font = '500 20px "JetBrains Mono", monospace'
  ctx.fillText(signature, cx, cy + size * 0.14)
  ctx.globalAlpha = 1

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function createClockMaterials() {
  return {
    agedBrass: new THREE.MeshStandardMaterial({
      color: '#B08A3E',
      metalness: 0.88,
      roughness: 0.28,
    }),
    polishedBrass: new THREE.MeshStandardMaterial({
      color: '#d4af61',
      metalness: 0.94,
      roughness: 0.16,
    }),
    patinaBrass: new THREE.MeshStandardMaterial({
      color: '#735826',
      metalness: 0.78,
      roughness: 0.46,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: '#1e2430',
      metalness: 0.86,
      roughness: 0.32,
    }),
    rubyJewel: new THREE.MeshStandardMaterial({
      color: '#a31621',
      metalness: 0.25,
      roughness: 0.08,
      emissive: new THREE.Color('#4d070c'),
      emissiveIntensity: 0.6,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#f2eadb',
      transparent: true,
      opacity: 0.16,
      roughness: 0.06,
      metalness: 0.05,
      reflectivity: 0.92,
      depthWrite: false,
    }),
    aurum25: new THREE.MeshStandardMaterial({
      color: '#FFD27A',
      metalness: 0.9,
      roughness: 0.18,
      emissive: new THREE.Color('#FFD27A'),
      emissiveIntensity: 1.5,
      toneMapped: false,
    }),
  }
}
