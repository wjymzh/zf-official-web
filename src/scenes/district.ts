import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { viewer } from './viewer'
import { curtainWall, leafTexture, paint, randomSource } from './parkTextures'

type Piece = [number, number, number, number, number, number, number, number?]
const tau = Math.PI * 2

function surface(school: boolean) {
  return paint(2048, 2048, (c) => {
    c.scale(10, 10)
    c.translate(102.4, 102.4)
    const rect = (x: number, z: number, w: number, h: number, color: string, r = 0) => {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(x - w / 2, z - h / 2, w, h, r)
      c.fill()
    }
    c.fillStyle = school ? '#486e61' : '#20324b'
    c.fillRect(-103, -103, 206, 206)
    function street(x: number, width: number) {
      rect(x, 0, width + 2, 210, school ? '#aaa799' : '#61738b')
      rect(x, 0, width, 210, school ? '#546073' : '#182738')
      rect(x, 0, 0.18, 210, '#dfac45')
      for (const s of [-1, 1]) {
        rect(x + s * (width / 2 - 0.35), 0, 0.12, 210, '#bdcfdf')
        for (let j = -100; j < 100; j += 4) rect(x + s * width * 0.25, j, 0.13, 2, '#cedbe9')
      }
    }
    if (school) {
      for (const x of [-54, 0, 54]) street(x, 5)
      c.rotate(Math.PI / 2)
      for (const x of [-40, -1, 35]) street(x, 5)
      c.rotate(-Math.PI / 2)
      for (const x of [-27, 27]) {
        rect(x, -20, 42, 26, '#b7beba', 1)
        rect(x, -20, 38, 23, '#708c77', 1)
        rect(x, -9, 12, 13, '#b8bfb4')
      }
      for (const s of [-1, 1]) {
        rect(s * 27, -47, 47, 1.6, '#bea991')
        rect(s * 27, -51, 47, 1.6, '#bea991')
        for (let j = 0; j < 7; j++) rect(s * (6 + j * 7), -49, 1.35, 11, '#bea991')
        for (const z of [-6, 5]) {
          for (let i = 0; i < 7; i++) rect(s * 4.6, z + i * 0.37, 2.3, 0.19, '#dce6e0')
        }
      }
      rect(-26, 16, 45, 30, '#447a57')
      for (let j = 0; j < 7; j++)
        rect(-26, 16, 44 - j * 0.92, 29 - j * 0.92, j === 6 ? '#468565' : '#c55b49', 16)
      for (let j = 0; j < 7; j++) {
        c.beginPath()
        c.roundRect(-48 + j * 0.46, 1.5 + j * 0.46, 44 - j * 0.92, 29 - j * 0.92, 16)
        c.lineWidth = 0.08
        c.strokeStyle = '#fff3e6'
        c.stroke()
      }
      c.lineWidth = 0.17
      for (let i = 0; i < 10; i++) rect(-39.5 + i * 3, 16, 3, 17, i % 2 ? '#5f9e5e' : '#51905b')
      c.strokeRect(-41, 7.5, 30, 17)
      c.strokeRect(-41, 11, 5, 10)
      c.strokeRect(-16, 11, 5, 10)
      c.beginPath()
      c.arc(-26, 16, 3.4, 0, tau)
      c.stroke()
      rect(-26, 16, 0.2, 17, '#ffffff')
      for (let i = 0; i < 2; i++) {
        const x = 14 + 17 * i
        rect(x, 15, 15, 22, '#317b94')
        c.strokeRect(x - 6.6, 5, 13.2, 20)
        c.beginPath()
        c.arc(x, 15, 2.5, 0, tau)
        c.stroke()
        rect(x, 15, 13.2, 0.17, 'white')
        for (const s of [-1, 1]) rect(x, 15 + s * 8, 4, 4, '#d28151')
      }
    } else {
      for (const x of [-61, 61]) street(x, 9)
      c.rotate(Math.PI / 2)
      for (const x of [-40, 38]) street(x, 8)
      c.rotate(-Math.PI / 2)
      street(0, 18)
      rect(0, 0, 1.3, 210, '#235257')
      for (const x of [-7, -3, 3, 7])
        for (let z = -90; z < 100; z += 20) {
          c.save()
          c.translate(x, z)
          if (x < 0) c.rotate(Math.PI)
          c.fillStyle = '#d1e0e9'
          c.beginPath()
          c.moveTo(0, -2)
          c.lineTo(0.7, -0.1)
          c.lineTo(-0.7, -0.1)
          c.fill()
          rect(0, 0.8, 0.26, 2.3, '#d1e0e9')
          c.restore()
        }
    }
    const random = randomSource(20)
    for (let i = 0; i < 120000; i++) {
      c.fillStyle = random() > 0.5 ? '#ddeaff14' : '#030f261c'
      c.fillRect(random() * 205 - 102, random() * 205 - 102, 0.1, 0.1)
    }
  })
}

export function mountDistrict(canvas: HTMLCanvasElement, school: boolean, index: number) {
  const { scene, renderer, dispose, invalidate } = viewer(canvas, draw)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500)
  const sky = new T.Fog(school ? 0x8ba8b1 : 0x142648, school ? 198 : 168, school ? 293 : 265)
  scene.fog = sky
  scene.background = new T.Color(sky.color)
  const sun = new T.DirectionalLight(school ? 0xffebcb : 0x90bbff, 2.3)
  sun.position.set(-50, 80, 37)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { top: 76, left: -76, right: 76, bottom: -76, near: 5, far: 230 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.06
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  scene.add(sun, new T.HemisphereLight(0xdbeaff, 0x8caabc, 1.3))
  const random = randomSource(86)
  const ground = new T.Mesh(
    new T.PlaneGeometry(204.8, 204.8),
    new T.MeshBasicMaterial({ map: surface(school) }),
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const shadow = new T.Mesh(ground.geometry, new T.ShadowMaterial({ opacity: 0.35 }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.025
  shadow.receiveShadow = true
  scene.add(shadow)

  const blocks: Piece[] = [],
    leaves: Piece[] = [],
    towers: Piece[] = [],
    lights: Piece[] = []
  const box = (...p: Piece) => blocks.push(p)
  function batch(parts: Piece[], geo: T.BufferGeometry, mat: T.Material, shade = false) {
    const objects = new T.InstancedMesh(geo, mat, parts.length),
      m = new T.Object3D(),
      color = new T.Color()
    parts.forEach(([x, y, z, w, h, d, tint, a], i) => {
      m.position.set(x, y, z)
      m.scale.set(w, h, d)
      m.rotation.y = a ?? 0
      m.updateMatrix()
      objects.setMatrixAt(i, m.matrix)
      objects.setColorAt(i, color.setHex(tint))
    })
    objects.castShadow = objects.receiveShadow = shade
    scene.add(objects)
  }
  function tree(x: number, z: number) {
    const size = 2.1 + random() * 2.6
    box(x, 0.93, z, 0.13, 1.8, 0.13, 0x3b362c)
    const color = school ? [0xe2ef96, 0xb0d784, 0x84bc9a][Math.floor(random() * 3)] : 0x729893
    for (const yaw of [0.15, 1.73])
      leaves.push([x, 1.5 + size * 0.36, z, size, size * 1.22, 1, color, yaw])
  }

  for (let i = -5; i <= 5; i++)
    for (let j = -4; j <= 4; j++) {
      const x = i * 19 + random() * 2,
        z = j * 22 + random() * 2
      if (
        school
          ? Math.abs(x) < 68 && Math.abs(z) < 50
          : Math.abs(x) < 16 || Math.abs(z) < 19 || (x > 0 && z > 0 && x < 48)
      )
        continue
      if (
        school &&
        (Math.abs(x) < 11 ||
          Math.abs(Math.abs(x) - 54) < 12 ||
          Math.min(Math.abs(z + 40), Math.abs(z + 1), Math.abs(z - 35)) < 11)
      )
        continue
      const h = school ? 6 + random() * 10 : z < 0 ? 13 + random() * 28 : 5 + random() * 9
      const w = 11 + random() * 6,
        d = 10 + random() * 6
      towers.push([x, h / 2, z, w, h, d, school ? 0x90bdcc : 0x6489bb])
      box(x, h, z, w + 0.5, 0.38, d + 0.5, 0x546779)
      box(x, h + 0.72, z, w * 0.5, 1.46, d * 0.5, 0x435268)
      for (let k = 0; k < 6; k++) tree(x - 7 + k * 2.6, z + d * 0.5 + 1.5)
    }

  const focus = new T.Vector3(),
    center = new T.Vector3()
  const sites = [
    [-27, -20, 37, 17],
    [27, -20, 30, 20],
    [-26, 16, 45, 30],
  ]
  const rim = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry()),
    new T.LineBasicMaterial({ color: 0x63edff, depthTest: true, transparent: true }),
  )
  rim.renderOrder = 3
  rim.visible = school
  scene.add(rim)
  const bands: T.Mesh<T.BoxGeometry, T.MeshBasicMaterial>[] = []
  const cars: Array<{ lane: number; position: number; row: number }> = []
  const fleet: T.InstancedMesh[] = []
  const transform = new T.Object3D()
  if (school) {
    function academic(x: number, z: number, w: number, d: number, floors: number, library = false) {
      const h = floors * 3
      const wall = new T.Mesh(
        new T.BoxGeometry(w, h, d),
        new T.MeshBasicMaterial({ map: curtainWall(22, floors, 14) }),
      )
      wall.position.set(x, h / 2, z)
      wall.castShadow = true
      scene.add(wall)
      const facade = library ? 0xdddacb : 0xbd7959
      for (let f = 0; f <= floors; f++) box(x, 3 * f, z, w + 0.6, 0.65, d + 0.6, facade)
      for (let j = 1; j < 12; j++)
        box(x - w / 2 + (j * w) / 12, h / 2, z, library ? 0.41 : 0.64, h, d + 0.93, facade)
      for (let k = 1; k < 4; k++) box(x, h / 2, z - d / 2 + (k * d) / 4, w + 0.66, h, 0.42, facade)
      for (const sign of [-1, 1]) {
        for (const edge of [-1, 1])
          box(x + (sign * w) / 2, h / 2, z + (edge * d) / 2, 0.82, h, 0.81, facade)
        for (let i = 0; i < 3; i++) {
          const u = x + sign * (w / 2 - 2.36)
          box(u, h + 1.07, z + 3.12 * (i - 1), 2.3, 0.87, 2.7, 0xbac7ce)
          box(u, h + 1.55, z + 3.12 * (i - 1), 1.7, 0.09, 2.21, 0x536476)
          for (let j = -2; j <= 2; j++)
            box(u, h + 1.62, z + 3.12 * (i - 1) + j * 0.37, 1.67, 0.03, 0.06, 0xabc5d3)
        }
      }
      box(x, h + 0.37, z, w + 1.2, 0.52, d + 1.2, 0xd9dcdb)
      box(x, h + 0.72, z, w - 0.4, 0.22, d - 0.4, 0x566b75)
      box(x, h + 1.1, z, w * 0.62, 0.73, d * 0.6, 0x69848b)
      for (let j = -3; j <= 3; j++)
        box(x + j * 2, h + 1.51, z, 1.94, 0.12, d * 0.58, library ? 0x416685 : 0x99bbc7)
      const side = z + d / 2
      box(x, 0.26, side + 1.6, 12, 0.5, 4.5, 0xe5dcc5)
      box(x, 4.98, side + 0.76, 12, 0.52, 4.7, 0xece6d6)
      for (let j = -2; j <= 2; j++) box(x + j * 2.4, 2.53, side + 2.15, 0.34, 4.9, 0.34, 0xe8eee7)
    }
    academic(-27, -20, 36, 15, 5)
    academic(27, -20, 29, 19, 4, true)
    for (let i = 0; i < 33; i++) {
      const z = -37 + i * 2.12
      for (const x of [-50, -4, 4, 49]) if (Math.abs(z + 1) > 4) tree(x, z)
    }
    for (let k = -23; k <= 23; k++)
      if (Math.abs(k) > 2) {
        tree(k * 2.05, 31.6)
        tree(k * 2.05, -35)
        if (Math.abs(Math.abs(k * 2.05) - 27) > 5) tree(k * 2.05, -5.8)
      }
    for (const s of [-1, 1]) {
      for (const z of [-53, -44, 40, 55]) {
        for (let i = 0; i < 15; i++) tree(s * (5 + i * 3.1), z + random() * 0.93)
      }
      for (let i = 0; i < 23; i++) {
        tree(s * 59, -32 + i * 2.8)
        if (i % 3 === 0) {
          const x = s * 4,
            z = -32 + i * 2.8
          box(x, 2.2, z, 0.1, 4.4, 0.1, 0x63757d)
          box(x - s * 0.51, 4.41, z, 1.12, 0.14, 0.29, 0xf3eed7)
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = s * (8 + i * 7.2)
        box(x, 0.07, -45, 5, 0.14, 2.1, 0x5a8770)
        for (let j = 0; j < 3; j++) tree(x - 2 + j * 2, -45)
      }
    }
    for (const x of [14, 31])
      for (const z of [5, 25]) {
        box(x, 1.33, z, 0.13, 2.66, 0.13, 0xddddee)
        box(x, 2.71, z, 1.52, 0.9, 0.15, 0xdfe6ec)
      }
    for (const x of [-40.9, -11.1]) {
      box(x, 1, 16, 0.14, 0.12, 5.1, 0xffffff)
      for (const z of [13.5, 18.5]) box(x, 0.52, z, 0.14, 1, 0.14, 0xffffff)
    }
    for (let i = 0; i < 5; i++)
      box(-26 + i * 0.08, 1 + i * 0.28, 27.5 + i * 0.59, 21, 0.23, 0.54, i % 2 ? 0x4885b7 : 0xe0effa)
    for (let i = 0; i < 5; i++) box(-35 + i * 4.5, 2.88, 30.3, 0.18, 5.75, 0.18, 0xcad9df)
    box(-26, 5.7, 28.84, 21, 0.24, 3.52, 0xf2ede3)
  } else {
    box(0, 6.62, 0, 215, 1.22, 15.5, 0x283e56)
    box(0, 7.24, 0, 215, 0.13, 15, 0x16243a)
    for (const s of [-1, 1]) {
      box(0, 7.6, 7.54 * s, 215, 0.72, 0.23, 0x7992aa)
      lights.push([0, 8, 7.54 * s, 209, 0.11, 0.15, 0x77d5ff])
      for (let k = -50; k <= 50; k++) box(k * 2, 7.32, 3.74 * s, 1.16, 0.026, 0.09, 0xdce3ed)
      const band = new T.Mesh(
        new T.BoxGeometry(210, 0.03, 6.84),
        new T.MeshBasicMaterial({ transparent: true, opacity: 0.33 }),
      )
      band.position.set(0, 7.31, s * 3.81)
      scene.add(band)
      bands.push(band)
      for (let k = -4; k <= 4; k++) {
        const x = k * 19
        if (k !== 0) {
          box(x, 3, s * 5, 1.45, 6, 1.6, 0x7287a1)
          box(x, 5.6, 0, 2.2, 1, 14.6, 0x637a91)
        }
        box(x, 10.1, s * 7.53, 0.11, 5, 0.11, 0x94b3d1)
        lights.push([x, 12.6, s * 6.66, 0.21, 0.12, 1.91, 0xffe1a3])
        if (Math.abs(x) > 11) tree(s * 11, x)
      }
    }
    box(0, 7.52, 0, 210, 0.42, 0.46, 0xb7c7db)
    // The body, glass and trim share the same transforms across all eight lanes.
    const inset = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0.04) =>
      new RoundedBoxGeometry(w, h, d, 1, r).translate(x, y, z)
    function vehicle(parts: T.BufferGeometry[], material: T.Material) {
      const mesh = new T.InstancedMesh(mergeGeometries(parts), material, 160)
      parts.forEach((part) => part.dispose())
      mesh.frustumCulled = false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
      fleet.push(mesh)
      return mesh
    }
    const shell = vehicle(
      [inset(4.31, 0.83, 1.84, 0, 0.64, 0, 0.24), inset(1.97, 0.17, 1.49, -0.23, 1.54, 0, 0.1)],
      new T.MeshLambertMaterial(),
    )
    const glass = inset(3.26, 0.63, 1.74, -0.2, 1.18, 0, 0.14)
    const pos = glass.getAttribute('position')
    for (let i = 0; i < pos.count; i++) {
      const y = (pos.getY(i) - 0.87) / 0.62
      pos.setX(i, (pos.getX(i) + 0.2) * (1 - y * 0.4) - 0.2)
      pos.setZ(i, pos.getZ(i) * (1 - y * 0.12))
    }
    glass.computeVertexNormals()
    const wheels = []
    for (const x of [-1.35, 1.35])
      for (const z of [-0.83, 0.83]) {
        wheels.push(
          new T.CylinderGeometry(0.37, 0.37, 0.24, 10)
            .rotateX(Math.PI / 2)
            .translate(x, 0.37, z)
            .toNonIndexed(),
        )
      }
    vehicle(
      [glass, ...wheels, inset(4.28, 0.06, 1.85, 0, 0.04, 0)],
      new T.MeshLambertMaterial({ color: 0x142333 }),
    )
    for (const side of [-1, 1]) {
      const lamps = [-0.59, 0.59].map((z) => inset(0.14, 0.21, 0.43, side * 2.1, 0.72, z))
      vehicle(lamps, new T.MeshBasicMaterial({ color: side === 1 ? 0xeaffff : 0xff432c }))
    }
    const paintColors = [0xeaf9ff, 0x5185b7, 0xb53f2f, 0x98a8bd, 0xe9f3fa, 0x354863]
    for (let j = 0; j < 2; j++)
      for (let lane = 0; lane < 4; lane++) {
        for (let i = 0; i < 20; i++) {
          shell.setColorAt(
            cars.length,
            new T.Color(paintColors[Math.floor(random() * paintColors.length)]),
          )
          cars.push({ lane, position: (i * 8 + random() * 2.8 + lane * 3.7) % 160, row: j })
        }
      }
    // Elevated connector from the southbound surface road to the viaduct.
    const path = new T.CatmullRomCurve3([
      new T.Vector3(8, 0.08, 62),
      new T.Vector3(12, 0.22, 41),
      new T.Vector3(16, 2.4, 24),
      new T.Vector3(27, 5.7, 14),
      new T.Vector3(56, 7.27, 9.43),
    ])
    const pts = path.getSpacedPoints(95)
    const offset = pts.map((v, i) =>
      v.clone().addScaledVector(
        path
          .getTangentAt(i / 95)
          .cross(new T.Vector3(0, 1, 0))
          .normalize(),
        2,
      ),
    )
    for (let i = 0; i < 95; i++) {
      const pt = pts[i],
        next = pts[i + 1],
        a = Math.atan2(next.x - pt.x, next.z - pt.z)
      box(pt.x, pt.y - 0.32, pt.z, 4.35, 0.65, 1.2, 0x324968, a)
      if (i % 4 < 2) lights.push([pt.x, pt.y + 0.06, pt.z, 0.11, 0.06, 1.1, 0xd4deeb, a])
      lights.push([offset[i].x, pt.y + 0.09, offset[i].z, 0.13, 0.1, 1.2, 0x77d9ff, a])
      if (i % 16 === 0 && pt.y > 1) box(pt.x, pt.y / 2 - 0.27, pt.z, 0.86, pt.y - 0.52, 0.86, 0x7390a0)
    }
  }
  batch(blocks, new T.BoxGeometry(), new T.MeshLambertMaterial(), true)
  batch(towers, new T.BoxGeometry(), new T.MeshBasicMaterial({ map: curtainWall(11, 8, 85) }))
  batch(
    leaves,
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: leafTexture(), alphaTest: 0.44, side: T.DoubleSide }),
  )
  if (lights.length) batch(lights, new T.BoxGeometry(), new T.MeshBasicMaterial())
  function select(i: number) {
    index = i
    if (school) {
      const [x, z, w, d] = sites[i]
      rim.scale.set(w + 0.95, i === 2 ? 0.27 : i === 0 ? 16.78 : 13.78, d + 1)
      rim.position.set(x, rim.scale.y * 0.5, z)
      focus.set(x * 0.8, 3, i === 2 ? 21 : -12)
    } else {
      bands.forEach((band, k) => band.material.color.setHex(i === k + 1 ? 0xff432d : 0x13eebe))
    }
    invalidate()
  }
  select(index)
  center.copy(focus)
  function draw(dt: number, reduced: boolean) {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 6)
    center.lerp(focus, k)
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    const span = Math.max(school ? 52 : 43, aspect * (school ? 35 : 27))
    camera.left = -span
    camera.right = span
    camera.top = span / aspect
    camera.bottom = -camera.top
    camera.position.set(school ? 49 : 69, school ? 115 : 94, 129).add(center)
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    cars.forEach(({ lane, row, position }, i) => {
      const congested = !row && index === 1 + Math.floor(lane / 2)
      const visible = congested || i % 2 === 0
      const speed = row ? 7 : congested ? 3 : 13
      if (!reduced) cars[i].position = (position + dt * speed) % 160
      const sign = lane < 2 ? -1 : 1
      const along = (position - 80) * sign
      const across = (lane - 1.5) * (row ? 4.4 : 3.69)
      transform.position.set(row ? across : along, row ? 0.07 : 7.36, row ? -along : across)
      transform.rotation.y = (row ? Math.PI / 2 : 0) + (sign < 0 ? Math.PI : 0)
      transform.scale.setScalar(visible ? 1 : 0)
      transform.updateMatrix()
      for (const part of fleet) part.setMatrixAt(i, transform.matrix)
    })
    for (const part of fleet) part.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
    return !reduced && (!school || center.distanceTo(focus) > 0.01)
  }
  return { dispose, select }
}
