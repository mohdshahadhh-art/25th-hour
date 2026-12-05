import * as THREE from 'three'
import { PHI } from './goldenRatio'
import { clamp } from './scrollState'

// Golden logarithmic spiral anchor points for Scenes A through G
// The camera glides smoothly along this curve as scroll progress goes 0 -> 1
export const SCENE_ANCHORS = {
  A: new THREE.Vector3(0, 0, 0),          // 0.00 - 0.146: Pocket Watch
  B: new THREE.Vector3(2.8, -1.6, -9.5),  // 0.146 - 0.30: Exploded Movement
  C: new THREE.Vector3(-3.4, 2.1, -21.0), // 0.30 - 0.48 (38.2% climax): Crowd & 1880 Oxblood Clock
  D: new THREE.Vector3(0.0, 0.0, -34.0),  // 0.48 - 0.68 (61.8% reveal): 25th Hour & Sea Window
  E: new THREE.Vector3(4.2, -2.0, -47.0), // 0.68 - 0.80: Celestial Clock
  F: new THREE.Vector3(-3.0, 1.5, -59.0), // 0.80 - 0.90: Steampunk Weights Clock
  G: new THREE.Vector3(0.0, 0.0, -72.0),  // 0.90 - 1.00: Constellation Finale
}

// Build a smooth logarithmic-spiral-inspired CatmullRomCurve3 for camera position & lookAt
export function createSpiralCameraCurves() {
  const b = Math.log(PHI) / (Math.PI / 2) // golden spiral growth factor

  const camPoints = [
    new THREE.Vector3(0, 0, 6.2), // Scene A front
    new THREE.Vector3(1.2, -0.5, 1.2), // Dive into opened pocket watch
    new THREE.Vector3(2.8, -1.6, -3.8), // Scene B: Exploded Movement
    new THREE.Vector3(0.4, 0.4, -10.5), // Spiral turn toward C
    new THREE.Vector3(-3.4, 2.1, -15.2), // Scene C: 1880 Oxblood Clock & Crowd
    new THREE.Vector3(-1.8 * Math.exp(b * 0.2), 1.0, -23.5), // Dive through 1880 clock center
    new THREE.Vector3(0, 0, -28.0), // Scene D: 25th Hour & Sea Window
    new THREE.Vector3(4.2, -2.0, -40.5), // Scene E: Celestial Clock
    new THREE.Vector3(-3.0, 1.5, -52.5), // Scene F: Steampunk Clock
    new THREE.Vector3(0, 0, -64.5), // Scene G: Constellation Finale
  ]

  const lookPoints = [
    SCENE_ANCHORS.A,
    new THREE.Vector3(1.2, -0.7, -4.0),
    SCENE_ANCHORS.B,
    new THREE.Vector3(-1.2, 0.8, -16.0),
    SCENE_ANCHORS.C,
    new THREE.Vector3(-1.2, 0.6, -28.0),
    SCENE_ANCHORS.D,
    SCENE_ANCHORS.E,
    SCENE_ANCHORS.F,
    SCENE_ANCHORS.G,
  ]

  return {
    camCurve: new THREE.CatmullRomCurve3(camPoints, false, 'catmullrom', 0.45),
    lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.45),
  }
}

export function sampleCameraAlongSpiral(curves, progress, outPos, outLook) {
  const t = clamp(progress, 0, 1)
  curves.camCurve.getPointAt(t, outPos)
  curves.lookCurve.getPointAt(t, outLook)
}
