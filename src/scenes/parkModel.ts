import * as T from 'three'
import { curtainWall, haloTexture, leafTexture, randomSource, sitePlan } from './parkTextures'

export const buildings = [
  { x: 0, z: -14, w: 28, d: 15, floor: 3 },
  { x: -35, z: 1, w: 21, d: 18, floor: 2 },
  { x: 36, z: -5, w: 21, d: 27, floor: 1 },
]
const tau = Math.PI * 2
type Part = [number, number, number, number, number, number, number, number?, number?]

export function buildPark(scene: T.Scene) {
  const random = randomSource(245)
  const solids: Part[] = [],
    luminous: Part[] = [],
    lamps: Part[] = [],
    leaves: Part[] = [],
    equipment: Part[] = []
  function batch(parts: Part[], shape: T.BufferGeometry, material: T.Material, castShadow = false) {
    const mesh = new T.InstancedMesh(shape, material, parts.length)
    const pivot = new T.Object3D()
    const tint = new T.Color()
    parts.forEach(([x, y, z, w, h, d, color, yaw = 0, roll = 0], i) => {
      pivot.position.set(x, y, z)
      pivot.rotation.set(0, yaw, roll)
      pivot.scale.set(w, h, d)
      pivot.updateMatrix()
      mesh.setMatrixAt(i, pivot.matrix)
      mesh.setColorAt(i, tint.setHex(color))
    })
    mesh.castShadow = castShadow
    mesh.receiveShadow = castShadow
    scene.add(mesh)
  }
  function box(...args: Part) {
    solids.push(args)
  }
  function strip(...args: Part) {
    luminous.push(args)
  }
  function lamp(x: number, y: number, z: number, diameter = 4, color = 0xffcb89) {
    lamps.push([x, y, z, diameter, diameter, 1, color, 0.34])
  }
  function tree(x: number, z: number, h: number) {
    box(x, h * 0.27, z, 0.115, h * 0.54, 0.115, 0x2e302f)
    const w = h * (0.48 + random() * 0.35)
    const tint = [0x88cda4, 0x90cabc, 0x97b5a7, 0x83d4b4][Math.floor(random() * 4)]
    for (let i = 0; i < 2; i++)
      leaves.push([x, h * 0.61, z, w, h * 0.85, 1, tint, random() * 0.5 + (i * Math.PI) / 2])
    if (random() < 0.22) lamp(x, 0.4, z + 0.35, 2.5, 0x509c87)
  }
  function facade(x: number, z: number, w: number, d: number, base: number, n: number, step: number) {
    const height = n * step
    const wall = new T.MeshBasicMaterial({
      map: curtainWall(Math.round(w / 1.5), n, Math.floor(random() * 7000) + 1),
    })
    const glass = new T.Mesh(new T.BoxGeometry(w, height, d), wall)
    glass.position.set(x, base + height / 2, z)
    glass.castShadow = true
    scene.add(glass)
    for (let f = 0; f <= n; f++) {
      box(x, base + step * f, z, w + 0.38, 0.22, d + 0.38, 0x98aebe)
      if (f > 0 && f % 3 === 0) strip(x, base + step * f + 0.1, z, w + 0.41, 0.055, d + 0.41, 0x90d5ff)
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i <= w / 2; i++)
        box(x - w / 2 + i * 2, base + height / 2, z + s * (d / 2 + 0.05), 0.086, height, 0.24, 0x9fb9c7)
      for (let i = 0; i <= d / 2; i++)
        box(x + s * (w / 2 + 0.05), base + height / 2, z - d / 2 + i * 2, 0.24, height, 0.086, 0x91aec6)
    }
  }
  function roof(x: number, z: number, w: number, d: number, h: number) {
    box(x, h + 0.17, z, w + 0.55, 0.45, d + 0.55, 0xa2b6c8)
    strip(x, h + 0.03, z, w + 0.65, 0.108, d + 0.65, 0x8ee0ff)
    box(x, h + 0.448, z, w - 0.62, 0.15, d - 0.62, 0x526981)
    for (let j = 0; j < 3; j++) {
      const u = x - w / 2 + 3 + j * 2.1
      box(u, h + 0.78, z - 2, 1.94, 0.9, 3.5, 0xbdd2d8)
      for (const offset of [-0.8, 0.8]) {
        equipment.push([u, h + 1.26, z - 2 + offset, 0.71, 0.13, 0.71, 0x253f55])
        equipment.push([u, h + 1.34, z - 2 + offset, 0.28, 0.05, 0.28, 0x9ba9b6])
      }
      box(u, h + 0.83, z + 1, 0.25, 0.38, 2.75, 0x8393a4)
    }
    box(x - w / 2 + 5.2, h + 0.76, z + 2.38, 6, 0.4, 0.36, 0xa8b4be)
    for (let r = -2; r <= 2; r++)
      for (let col = 0; col < 4; col++) {
        const u = x + w / 2 - 2.2 - col * 1.91
        box(u, h + 0.7, z + r * 2.02, 1.84, 0.16, 1.93, 0x103760)
        box(u, h + 0.79, z + r * 2.02, 0.033, 0.025, 1.9, 0x7e8ea1)
      }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) lamp(x + (s * w) / 2, h + 0.39, z + (t * d) / 2, 3, 0x60bcff)
  }
  function lobby(x: number, z: number) {
    box(x, 0.24, z + 1.3, 12, 0.42, 3.9, 0x73869d)
    box(x, 0.1, z + 2.35, 13, 0.21, 3.4, 0x788c9e)
    box(x, 3.38, z + 1.86, 11, 0.26, 3.9, 0x45546a)
    strip(x, 3.25, z + 3.8, 11, 0.08, 0.1, 0xfff1ba)
    for (const s of [-1, 1]) {
      box(x + s * 4.8, 1.7, z + 3.36, 0.19, 3.32, 0.19, 0xc9d0d6)
      lamp(x + s * 3, 2.95, z + 2.1)
    }
  }

  const ground = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshBasicMaterial({ map: sitePlan() }))
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const shadows = new T.Mesh(new T.PlaneGeometry(160, 160), new T.ShadowMaterial({ opacity: 0.35 }))
  shadows.rotation.x = -Math.PI / 2
  shadows.position.y = 0.018
  shadows.receiveShadow = true
  scene.add(shadows)

  // Raised glass research block and a stepped office wing, linked at the fourth level.
  facade(0, -14, 28, 15, 0, 6, 3.25)
  facade(-3, -15, 22, 13, 19.5, 3, 3.25)
  roof(-3, -15, 22, 13, 29.25)
  for (let i = 0; i < 4; i++) {
    box(10.4 + i * 0.75, 19.78, -14, 0.33, 0.48, 11, 0x376159)
    for (let k = 0; k < 4; k++) treeOnTerrace(10.4 + i * 0.75, -18 + k * 2.5)
  }
  function treeOnTerrace(x: number, z: number) {
    leaves.push([x, 20.55, z, 1.65, 1.75, 1, 0x97d695, 0.4])
  }
  for (const u of [-13.85, 7.86]) {
    box(u, 14.65, -8.1, 0.46, 29.4, 3.9, 0x92a9ba)
    strip(u, 14.65, -6.11, 0.115, 29.4, 0.09, 0x8ce5ff)
  }
  for (let i = 0; i < 7; i++) {
    box(13.96, 9.76, -20 + i * 2.1, 0.85, 19.55, 0.2, 0xa5c0cb)
    strip(14.41, 9.76, -20 + i * 2.1, 0.09, 19.55, 0.055, 0x70d7ff)
  }
  lobby(-2, -6.5)

  facade(-35, 1, 21, 18, 0, 5, 3.25)
  roof(-35, 1, 21, 18, 16.25)
  for (let k = 1; k <= 5; k++) {
    box(-35, 3.25 * k, 1, 22.4, 0.3, 19.55, 0xb1c7d6)
    strip(-35, 3.25 * k - 0.13, 10.79, 22.45, 0.064, 0.06, 0xbbeeff)
  }
  for (let k = 0; k < 8; k++) box(-44 + k * 0.56, 8.17, 10.56, 0.14, 16.3, 0.82, 0xdeae79)
  lobby(-33, 10)
  facade(-35, -14.5, 15, 10, 0, 4, 3.25)
  roof(-35, -14.5, 15, 10, 13)
  facade(-19, -13, 11, 3.9, 9.75, 1, 3.25)
  strip(-19, 9.72, -10.99, 11, 0.12, 0.16, 0xd7f5ff)
  for (let k = 0; k < 9; k++)
    box(-24 + k * 1.28, 11.34, -10.91, 0.105, 3.78, 0.15, 0xa8c5d3, 0, k % 2 ? 0.36 : -0.36)

  // Production hall with sawtooth skylights, folded zinc roof and loading docks.
  facade(36, -5, 21, 27, 0, 2, 4.35)
  for (let i = 0; i < 4; i++) {
    const x = 27.98 + i * 5.25
    box(x, 9.52, -5, 5.54, 0.22, 27.86, 0x869db4, 0, 0.292)
    for (let j = -4; j <= 4; j++) {
      box(x, 9.74, -5 + j * 2.45, 3.9, 0.09, 2.32, 0x123c64, 0, 0.292)
      for (let k = -1; k <= 1; k++)
        box(x + k * 0.97, 9.798 + k * 0.293, -5 + j * 2.45, 0.035, 0.035, 2.31, 0x5a8aad)
    }
    for (let j = -11; j <= 11; j++) box(x, 9.67, -5 + j * 1.19, 5.55, 0.065, 0.068, 0xd7e6ef, 0, 0.292)
    strip(x + 2.62, 9.45, -5, 0.13, 1.52, 27.55, 0x78bdec)
    box(x, 9.37, 8.65, 5.57, 0.28, 0.45, 0xb8d2e1, 0, 0.292)
  }
  for (let i = 0; i < 3; i++) {
    const x = 29 + i * 7
    box(x, 2.05, 8.63, 5, 4.1, 0.3, 0x394c61)
    for (let k = 0; k < 10; k++) box(x, k * 0.37 + 0.25, 8.81, 4.9, 0.045, 0.08, 0x8ba4b7)
    box(x, 4.32, 9.8, 6, 0.17, 3, 0x879eac)
    strip(x, 4.18, 10.97, 5.2, 0.08, 0.09, 0xffdf96)
    lamp(x, 4.1, 10.9, 4)
    for (const s of [-1, 1]) box(x + s * 2.55, 0.52, 9.5, 0.19, 1.04, 0.19, 0xe6ac57)
  }
  for (let j = 0; j < 9; j++) box(46.65, 4.45, 7 - j * 3, 0.45, 8.9, 0.23, 0x9dbbd1)

  // Landscaped arrival court with a circular reflecting pool.
  equipment.push([0, 0.16, 16.8, 9.5, 0.26, 7.3, 0x9caebe])
  equipment.push([0, 0.31, 16.8, 9.1, 0.1, 6.9, 0x0d6683])
  for (const r of [1.65, 4.22, 8.86]) {
    const ring = new T.Mesh(
      new T.RingGeometry(r - 0.1, r, 90),
      new T.MeshBasicMaterial({ color: 0x6ddaff }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.scale.y = 0.76
    ring.position.set(0, 0.405, 16.8)
    scene.add(ring)
  }
  for (let k = 0; k < 40; k++) {
    const a = (k * tau) / 40
    const x = 4.2 * Math.cos(a),
      z = 16.8 + 3.19 * Math.sin(a)
    strip(x, 1, z, 0.055, 1.3, 0.055, 0x8be1fd)
    if (k % 4 === 0) lamp(x, 0.66, z, 2.1, 0x53cfff)
  }
  for (let i = 0; i < 68; i++) {
    const a = (i * tau) / 68
    const x = 13.7 * Math.cos(a),
      z = 16.8 + 10.65 * Math.sin(a)
    if (Math.abs(x) > 3 && i % 2 === 0) tree(x, z, 1.96 + random() * 2.63)
    if (i % 4 === 0) lamp(x, 0.7, z, 2.6)
  }
  for (let i = 0; i < 34; i++) {
    const z = -26 + i * 1.65
    if (Math.abs(z - 2) < 4) continue
    for (const x of [-22.85, -17.23, 17.23, 22.85, -48.9, 48.9]) {
      tree(x + random() * 0.66, z, 2.2 + random() * 3.3)
      if (i % 5 === 0) {
        box(x, 1.84, z, 0.09, 3.68, 0.09, 0x3e5164)
        lamp(x, 3.74, z, 4.65)
      }
    }
  }
  for (let i = 0; i < 60; i++) {
    const x = -50 + i * 1.7
    if (Math.abs(Math.abs(x) - 20) < 3) continue
    tree(x, -25 + random(), 2.5 + random() * 3.1)
    if (Math.abs(x) > 23) tree(x, 28 + random(), 2.5 + random() * 3.5)
    if (i % 4 === 0) lamp(x, 1.3, 29, 2.5)
  }

  function car(x: number, z: number, yaw: number) {
    const paint = [0x214568, 0x8c5546, 0xd8d9dd, 0x768797, 0x23364b][Math.floor(random() * 5)]
    box(x, 0.51, z, 1.43, 0.66, 3.25, paint, yaw)
    box(x, 0.99, z, 1.29, 0.46, 1.96, 0x162a36, yaw)
    box(x, 1.23, z, 1.23, 0.11, 1.6, paint, yaw)
    for (const dir of [-1, 1]) {
      const dx = dir * 1.64 * Math.sin(yaw),
        dz = dir * 1.64 * Math.cos(yaw)
      strip(x + dx, 0.54, z + dz, 1.16, 0.11, 0.05, dir === 1 ? 0xbcedff : 0xff794e, yaw)
    }
  }
  for (const s of [-1, 1]) {
    for (let i = -5; i <= 5; i++) if (random() > 0.25) car(36 * s + i * 1.68, 23, 0)
    for (let i = 0; i < 6; i++) {
      car(-45 + i * 17, -32 + s * 2, (s * Math.PI) / 2)
      car(-43 + i * 17, 36 + s * 2, (s * Math.PI) / 2)
    }
  }

  // The skyline beyond the site stays subdued so the live floor remains the focal point.
  box(0, -0.32, 0, 550, 0.4, 550, 0x13233a)
  const backdrop: Part[] = []
  for (let i = -6; i <= 6; i++)
    for (let j = -4; j <= 3; j++) {
      const x = i * 22 + random() * 3,
        z = j * 26 + random() * 4
      if (Math.abs(x) < 68 && Math.abs(z) < 47) continue
      const w = 10 + random() * 9,
        d = 12 + random() * 9,
        h = 8 + random() * (z > 0 ? 9 : 33)
      backdrop.push([x, h / 2, z, w, h, d, 0x43658f])
      box(x, h + 1, z, w * 0.55, 2, d * 0.41, 0x475a72)
      box(x, h, z, w + 0.27, 0.32, d + 0.27, 0x415773)
      box(x, h + 2.14, z, w * 0.47, 0.4, d * 0.35, 0x2f465e)
      for (let k = 0; k < 4; k++) tree(x - w * 0.4 + k * 3, z + d * 0.58, 4 + random() * 2)
    }

  batch(backdrop, new T.BoxGeometry(), new T.MeshBasicMaterial({ map: curtainWall(12, 9, 7) }))
  batch(solids, new T.BoxGeometry(), new T.MeshLambertMaterial(), true)
  batch(equipment, new T.CylinderGeometry(1, 1, 1, 48), new T.MeshLambertMaterial(), true)
  batch(luminous, new T.BoxGeometry(), new T.MeshBasicMaterial())
  batch(
    leaves,
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: leafTexture(), alphaTest: 0.42, side: T.DoubleSide }),
  )
  batch(
    lamps,
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: haloTexture(),
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
}

// Two service roads run north–south, each with one vehicle in each lane.
export function traffic(scene: T.Scene) {
  const geometry = new T.BoxGeometry()
  const flare = new T.MeshBasicMaterial({
    map: haloTexture(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const vehicle = new T.Group()
  function shell(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ color }))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    vehicle.add(mesh)
  }
  shell(0, 0.49, 0, 1.48, 0.66, 3.75, 0x95aec1)
  shell(0, 0.94, -0.2, 1.38, 0.48, 2.53, 0x21344d)
  shell(0, 1.21, -0.2, 1.28, 0.13, 1.86, 0xc0d2e1)
  for (const s of [-1, 1]) {
    shell(0.46 * s, 0.55, 1.9, 0.38, 0.2, 0.09, 0xe0feff)
    shell(0.46 * s, 0.55, -1.9, 0.43, 0.18, 0.09, 0xff5138)
    for (const z of [-1.24, 1.24]) shell(0.71 * s, 0.31, z, 0.12, 0.56, 0.67, 0x09131c)
  }
  const beam = new T.Mesh(new T.PlaneGeometry(3.8, 8), flare)
  beam.rotation.x = -Math.PI / 2
  beam.position.set(0, 0.075, 3.5)
  vehicle.add(beam)
  const cars = Array.from({ length: 4 }, (_, i) => {
    const car = vehicle.clone()
    const dir = i % 2 ? -1 : 1
    car.rotation.y = dir > 0 ? 0 : Math.PI
    car.position.x = (i < 2 ? -20 : 20) - dir * 0.93
    scene.add(car)
    return { car, dir, offset: [44, 69, 56, 32][i] }
  })
  let t = 0
  return (dt: number) => {
    t += dt
    cars.forEach(({ car, dir, offset }, i) => {
      car.position.z = dir * (((offset + t * (4 + i * 0.27)) % 110) - 55)
    })
  }
}
