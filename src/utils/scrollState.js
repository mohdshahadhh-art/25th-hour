// Shared mutable state read inside R3F useFrame at 60fps without React re-renders.
export const scrollState = {
  progress: 0, // 0..1 overall page scroll
  velocity: 0, // smoothed scroll velocity
  pointerX: 0, // -1..1
  pointerY: 0, // -1..1
  dragRotX: 0,
  dragRotY: 0,
  isDragging: false,
  burstAmount: 0, // 0..1 warm light burst when 25th plate clicks in
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}
