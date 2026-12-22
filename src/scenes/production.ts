import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { viewer } from './viewer'

const tau = Math.PI * 2
const ease = T.MathUtils.smootherstep
type Parent = T.Object3D

// Collapse repeated static parts within a moving assembly into instanced draws.
function batch(group: T.Group) {
  const bins = new Map<string, T.Mesh[]>()
  for (const child of group.children) {
    if (!(child instanceof T.Mesh) || child instanceof T.InstancedMesh) continue
    const key = child.geometry.uuid + child.material.uuid
    const pile = bins.get(key) ?? []
    pile.push(child)
    bins.set(key, pile)
  }
  for (const pile of bins.values()) {
    if (pile.length < 2) continue
    const instances = new T.InstancedMesh(pile[0].geometry, pile[0].material, pile.length)
    instances.castShadow = instances.receiveShadow = true
    pile.forEach((mesh, i) => {
      mesh.updateMatrix()
      instances.setMatrixAt(i, mesh.matrix)
      group.remove(mesh)
    })
    group.add(instances)
  }
}

export function mountProduction(
  canvas: HTMLCanvasElement,
  report: (completed: number, phase: number) => void,
) {
  const { scene, renderer, invalidate, dispose } = viewer(canvas, draw)
  const camera = new T.OrthographicCamera(-9, 9, 6, -6, 0.1, 100)
  scene.background = new T.Color(0x0c1928)
  scene.fog = new T.Fog(0x0d1b2c, 28, 43)
  const studio = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(studio, 0.03)
  scene.environment = env.texture
  scene.environmentIntensity = 0.52
  studio.dispose()
  pmrem.dispose()
  const main = new T.DirectionalLight(0xfff5e2, 1.85)
  main.position.set(6, 12, 7)
  main.castShadow = true
  Object.assign(main.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 0.1, far: 40 })
  main.shadow.mapSize.set(1024, 1024)
  main.shadow.normalBias = 0.018
  const back = new T.DirectionalLight(0x8fceff, 3.4)
  back.position.set(-4, 6, -6)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  scene.add(main, back)

  const cube = new T.BoxGeometry(),
    drum = new T.CylinderGeometry(1, 1, 1, 32)
  const metal = (color: number, metalness = 0.55, roughness = 0.32) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  const luminous = (color: number) => new T.MeshBasicMaterial({ color })
  const steel = metal(0xc5d4de, 0.83, 0.22),
    iron = metal(0x445774),
    black = metal(0x172231, 0.3)
  const orange = metal(0xff8214, 0.29),
    blue = metal(0x0a64c5, 0.43),
    white = metal(0xc2d2e2, 0.39)
  const copper = metal(0xee8537, 0.68),
    yellow = metal(0xfdbd40, 0.1),
    slate = metal(0x253d56, 0.2)
  const light = luminous(0x77dfff),
    green = luminous(0x4dffbd),
    led = luminous(0xffb641)
  function part(
    parent: Parent,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  function box(
    p: Parent,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    return part(p, cube, m, x, y, z, w, h, d)
  }
  function cyl(p: Parent, m: T.Material, x: number, y: number, z: number, r: number, h: number) {
    return part(p, drum, m, x, y, z, r, h, r)
  }
  const fixed = new T.Group()
  scene.add(fixed)
  // Epoxy floor, pedestrian markings, guarded service aisle, control cabinets.
  box(fixed, metal(0x263749, 0.22, 0.52), 0, -0.12, 0, 60, 0.2, 50)
  for (let i = -14; i < 15; i++) {
    box(fixed, black, i * 2, -0.018, 0, 0.016, 0.006, 45)
    box(fixed, black, 0, -0.018, i * 2, 60, 0.006, 0.016)
  }
  for (const z of [2.2, 2.37, -4.45]) {
    box(fixed, yellow, 0, -0.01, z, 23, 0.01, 0.064)
  }
  for (let i = -13; i <= 13; i++)
    box(fixed, iron, i * 0.75, -0.012, 2.97, 0.47, 0.009, 0.7).rotation.y = -0.45
  for (let i = -6; i <= 6; i++) {
    const x = i * 2.5
    box(fixed, iron, x, 1.3, -4.68, 0.08, 2.6, 0.08)
    box(fixed, yellow, x, 2.57, -4.68, 2.5, 0.08, 0.07)
    box(fixed, yellow, x, 0.26, -4.68, 2.5, 0.08, 0.07)
    for (let k = 0; k < 14; k++) box(fixed, black, x + 0.17 * k, 1.4, -4.68, 0.018, 2.3, 0.018)
    for (let k = 0; k < 8; k++) box(fixed, black, x, 0.45 + 0.27 * k, -4.68, 2.5, 0.014, 0.014)
    box(fixed, slate, x, 1.46, -7, 2.38, 2.94, 1.3)
    box(fixed, iron, x, 1.46, -6.33, 2.21, 2.8, 0.06)
    box(fixed, black, x, 2.16, -6.28, 1.77, 0.53, 0.04)
    for (let j = 0; j < 4; j++) box(fixed, light, x - 0.73 + j * 0.18, 2.19, -6.24, 0.11, 0.09, 0.04)
    for (let j = 0; j < 7; j++) box(fixed, black, x, 0.42 + j * 0.09, -6.27, 1.19, 0.032, 0.05)
  }
  for (let i = -3; i < 4; i++) {
    box(fixed, slate, i * 5, 4.1, -9, 0.35, 8.2, 0.36)
    box(fixed, light, i * 5, 4, -8.78, 0.065, 5, 0.05)
  }
  for (const h of [3.6, 4.05, 4.5]) {
    cyl(fixed, iron, 0, h, -7, 0.125, 30).rotation.z = Math.PI / 2
    for (let k = -4; k <= 4; k++) cyl(fixed, steel, k * 3, h, -7, 0.15, 0.11).rotation.z = Math.PI / 2
  }
  // Indexed roller conveyor.
  for (const side of [-1, 1]) {
    const z = side * 0.89
    box(fixed, iron, 0, 0.86, z, 19, 0.42, 0.16)
    box(fixed, steel, 0, 1.08, z, 19, 0.05, 0.18)
    box(fixed, black, 0, 0.92, z + side * 0.09, 19, 0.11, 0.02)
    for (let i = -6; i <= 6; i++) {
      const x = i * 1.55
      box(fixed, steel, x, 0.42, z, 0.14, 0.77, 0.14)
      box(fixed, black, x, 0.07, z, 0.35, 0.13, 0.34)
      box(fixed, iron, x, 0.22, 0, 0.13, 0.13, 1.8)
      box(fixed, light, x, 0.925, z + side * 0.101, 1.14, 0.031, 0.02)
      for (const offset of [-0.66, 0.66])
        cyl(fixed, steel, x + offset, 0.92, z + side * 0.115, 0.045, 0.06).rotation.x = Math.PI / 2
    }
  }
  for (let i = -42; i <= 42; i++)
    cyl(fixed, steel, i * 0.222, 1.015, 0, 0.104, 1.7).rotation.x = Math.PI / 2

  function ring(parent: Parent, m: T.Material, r: number, inner: number, y: number, h: number) {
    const profile = [
      [inner, -h / 2],
      [r, -h / 2],
      [r, h / 2],
      [inner, h / 2],
      [inner, -h / 2],
    ].map(([a, b]) => new T.Vector2(a, b))
    return part(parent, new T.LatheGeometry(profile, 40), m, 0, y, 0, 1, 1, 1)
  }
  function insert(kind: number) {
    const group = new T.Group()
    if (kind === 0) {
      cyl(group, steel, 0, -0.025, 0, 0.32, 0.11)
      cyl(group, steel, 0, 0.112, 0, 0.082, 0.26)
      for (let j = 0; j < 12; j++) {
        const a = (j * tau) / 12
        cyl(group, copper, 0.24 * Math.sin(a), 0.02, 0.24 * Math.cos(a), 0.058, 0.126)
      }
    } else {
      ring(group, steel, 0.48, 0.11, 0.04, 0.08)
      ring(group, iron, 0.245, 0.104, 0.112, 0.074)
      for (let j = 0; j < 6; j++) {
        const a = (j * tau) / 6
        cyl(group, black, 0.385 * Math.sin(a), 0.084, 0.385 * Math.cos(a), 0.026, 0.014)
      }
    }
    batch(group)
    return group
  }
  const pitch = 3.45
  const work = new T.Group()
  box(work, black, 0, 0.054, 0, 1.57, 0.108, 1.46)
  box(work, steel, 0, 0.127, 0, 1.49, 0.045, 1.39)
  cyl(work, iron, 0, 0.17, 0, 0.59, 0.071)
  ring(work, blue, 0.455, 0.35, 0.51, 0.61)
  for (let j = 0; j < 25; j++) {
    const a = (j * tau) / 25
    box(work, blue, 0.464 * Math.sin(a), 0.515, 0.464 * Math.cos(a), 0.034, 0.56, 0.075).rotation.y = a
  }
  ring(work, steel, 0.49, 0.348, 0.84, 0.055)
  for (const x of [-0.65, 0.65])
    for (const z of [-0.58, 0.58]) cyl(work, black, x, 0.165, z, 0.045, 0.04)
  batch(work)
  const pallets = Array.from({ length: 6 }, (_, i) => {
    const pallet = work.clone()
    const rotor = insert(0),
      lid = insert(1)
    rotor.position.y = 0.78
    lid.position.y = 0.87
    pallet.add(rotor, lid)
    scene.add(pallet)
    return { pallet, rotor, lid, index: i - 3 }
  })

  function robot(kind: number) {
    const x = kind === 0 ? -pitch : 0,
      side = kind === 0 ? -1 : 1
    const supply = x + side * 1.58
    box(fixed, iron, x, 0.22, -2.45, 1.64, 0.43, 1.58)
    box(fixed, orange, x, 0.46, -2.45, 1.55, 0.1, 1.54)
    cyl(fixed, black, x, 0.67, -2.45, 0.65, 0.3)
    cyl(fixed, orange, x, 0.87, -2.45, 0.59, 0.2)
    box(fixed, slate, supply, 0.82, -2.15, 0.99, 1.64, 1.05)
    box(fixed, steel, supply, 1.69, -2.15, 1.13, 0.1, 1.13)
    cyl(fixed, black, supply, 1.8, -2.15, 0.515, 0.12)
    const base = new T.Group(),
      lower = new T.Group(),
      upper = new T.Group(),
      tool = new T.Group()
    scene.add(base, tool)
    base.position.set(x, 1.68, -2.45)
    base.add(lower, upper)
    cyl(base, orange, 0, -0.38, 0, 0.46, 0.78)
    cyl(base, black, 0, -0.67, 0, 0.48, 0.11)
    const L = 2.1
    for (const [i, link] of [lower, upper].entries()) {
      const r = i === 0 ? 0.345 : 0.275
      box(link, orange, 0, L / 2, 0, r * 1.65, L, r * 1.48)
      box(link, orange, 0, L / 2, 0, r * 1.99, L * 0.72, r * 1.63)
      for (const s of [-1, 1]) {
        box(link, black, s * r * 0.85, L * 0.48, 0, 0.065, L * 0.55, r * 0.6)
        box(link, steel, s * r * 0.87, L * 0.51, 0, 0.069, L * 0.31, 0.083)
        cyl(link, iron, s * (r + 0.065), 0, 0, r * 0.94, 0.1).rotation.z = Math.PI / 2
        cyl(link, black, s * (r + 0.133), 0, 0, r * 0.69, 0.055).rotation.z = Math.PI / 2
        cyl(link, steel, s * (r + 0.17), 0, 0, r * 0.27, 0.036).rotation.z = Math.PI / 2
      }
      cyl(link, orange, 0, 0, 0, r * 1.37, r * 2).rotation.z = Math.PI / 2
      const hose = new T.CatmullRomCurve3([
        new T.Vector3(0, 0.1, -r),
        new T.Vector3(0.1, 0.78, -r - 0.28),
        new T.Vector3(0, L - 0.2, -r),
        new T.Vector3(0, L, -0.1),
      ])
      part(link, new T.TubeGeometry(hose, 20, 0.045, 6, false), black, 0, 0, 0, 1, 1, 1)
      batch(link)
    }
    cyl(tool, orange, 0, 0, 0, 0.26, 0.36)
    cyl(tool, iron, 0, -0.235, 0, 0.2, 0.18)
    cyl(tool, steel, 0, -0.36, 0, 0.158, 0.13)
    box(tool, black, 0, -0.47, 0, 0.87, 0.12, 0.22)
    for (const s of [-1, 1])
      box(tool, steel, s * (kind === 0 ? 0.25 : 0.38), -0.625, 0, 0.067, 0.21, 0.11)
    const piece = insert(kind)
    scene.add(piece)
    return (t: number) => {
      // Solve the two equal-length links in the vertical plane through the wrist.
      const reach = ease(t, 0.12, 0.39) - ease(t, 0.64, 0.96)
      const wx = T.MathUtils.lerp(supply, x, reach)
      const wz = T.MathUtils.lerp(-2.15, 0, reach)
      const drop = ease(t, 0.39, 0.5) - ease(t, 0.55, 0.66)
      const lift = ease(t, 0, 0.12) - ease(t, 0.92, 1)
      const mountY = 1.119 + (kind === 0 ? 0.78 : 0.87)
      const wy = T.MathUtils.lerp(1.94, 3.31, lift) - drop * (3.31 - mountY)
      tool.position.set(wx, wy + 0.815, wz)
      piece.visible = t < 0.5 || t > 0.93
      piece.position.set(t < 0.5 ? wx : supply, t < 0.5 ? wy : 1.94, t < 0.5 ? wz : -2.15)
      const dist = Math.hypot(wx - x, wz + 2.45),
        rise = tool.position.y - 1.68
      const angle = Math.atan2(rise, dist),
        bend = Math.acos(Math.min(1, Math.hypot(dist, rise) / (2 * L)))
      base.rotation.y = Math.atan2(wx - x, wz + 2.45)
      lower.rotation.x = Math.PI / 2 - angle - bend
      upper.position.set(0, L * Math.sin(angle + bend), L * Math.cos(angle + bend))
      upper.rotation.x = Math.PI / 2 - angle + bend
    }
  }
  const arms = [robot(0), robot(1)]

  // Inspection gantry, HMI, signal tower and light curtain.
  for (const s of [-1, 1]) {
    box(fixed, white, pitch, 1.89, s * 1.23, 0.52, 3.78, 0.34)
    box(fixed, slate, pitch, 0.22, s * 1.23, 0.77, 0.44, 0.63)
    box(fixed, blue, pitch, 1.94, s * 1.43, 0.28, 3.4, 0.07)
    for (let j = 0; j < 5; j++) box(fixed, iron, pitch, 3.01 + j * 0.1, s * 1.48, 0.18, 0.044, 0.055)
  }
  box(fixed, blue, pitch, 3.89, 0, 0.92, 0.44, 3.06)
  box(fixed, white, pitch, 4.14, 0, 1.01, 0.09, 3.13)
  box(fixed, light, pitch, 3.63, 0, 0.27, 0.12, 2.1)
  cyl(fixed, black, pitch, 4.51, -1, 0.06, 0.68)
  for (let i = 0; i < 3; i++)
    cyl(fixed, [iron, led, green][i], pitch, 4.79 + 0.145 * i, -1, 0.114, 0.131)
  box(fixed, black, pitch, 2.25, 1.56, 1.12, 0.85, 0.16)
  box(fixed, slate, pitch, 2.25, 1.65, 0.91, 0.66, 0.02)
  for (let j = 0; j < 4; j++)
    box(
      fixed,
      j === 3 ? green : light,
      pitch - 0.17 + j * 0.037,
      2.46 - j * 0.134,
      1.67,
      0.45 + j * 0.097,
      0.042,
      0.012,
    )
  const scanner = new T.Group()
  const glass = new T.MeshBasicMaterial({
    color: 0x1acffa,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  })
  box(scanner, glass, 0, 2.4, 0, 0.025, 2.38, 1.49)
  box(scanner, green, 0, 1.29, 0, 0.032, 0.04, 1.49)
  scene.add(scanner)
  batch(fixed)

  let elapsed = 1.36,
    speed = 1,
    running = true,
    last = -1
  function draw(dt: number, reduced: boolean) {
    if (running && !reduced) elapsed += dt * speed
    const cycle = elapsed / 5
    const t = cycle % 1,
      travel = ease(t, 0.69, 0.98)
    arms.forEach((move) => move(t))
    for (const { pallet, index, rotor, lid } of pallets) {
      pallet.position.set((index + travel) * pitch, 1.119, 0)
      rotor.visible = index > -1 || (index === -1 && t >= 0.5)
      lid.visible = index > 0 || (index === 0 && t >= 0.5)
    }
    scanner.visible = t < 0.69
    scanner.position.x = pitch + (ease(t, 0.05, 0.65) - 0.5) * 1.25
    const tick = Math.floor(cycle) * 3 + (t < 0.39 ? 0 : t < 0.69 ? 1 : 2)
    if (tick !== last) {
      last = tick
      report(Math.floor(cycle), tick % 3)
    }
    const ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    const width = Math.max(14.1, Math.min(16.8, ratio * 13.8), ratio * 9.9)
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = width / ratio / 2
    camera.bottom = -camera.top
    camera.position.set(8, 13, 21)
    camera.lookAt(-0.5, 1.5, -0.6)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    return running && !reduced
  }
  return {
    setPlayback(playing: boolean, rate: number) {
      running = playing
      speed = rate
      invalidate()
    },
    step() {
      elapsed += 1.67
      invalidate()
    },
    dispose() {
      env.dispose()
      dispose()
    },
  }
}
