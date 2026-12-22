import * as T from 'three'

export type Layer = 'building' | 'water' | 'power' | 'solar'

type Point = [number, number, number]
const solarColors = [0x27efbf, 0x27efbf, 0xffaf37, 0x27efbf]

export function utilities(scene: T.Scene) {
  const water = new T.Group(),
    power = new T.Group(),
    solar = new T.Group()
  const groups = { water, power, solar }
  scene.add(water, power, solar)
  const time = { value: 0 }
  function run(group: T.Group, coords: Point[], radius: number, color: number) {
    // Preserve straight stretches and insert tangent elbows at each corner.
    const points = coords.map((p) => new T.Vector3(...p))
    const path = new T.CurvePath<T.Vector3>()
    let last = points[0]
    for (let i = 1; i < points.length - 1; i++) {
      const point = points[i]
      const turn = Math.min(1.15, point.distanceTo(last) * 0.4, point.distanceTo(points[i + 1]) * 0.4)
      const a = point.clone().lerp(last, turn / point.distanceTo(last))
      const b = point.clone().lerp(points[i + 1], turn / point.distanceTo(points[i + 1]))
      path.add(new T.LineCurve3(last, a))
      path.add(new T.QuadraticBezierCurve3(a, point, b))
      last = b
    }
    path.add(new T.LineCurve3(last, points.at(-1)!))
    const length = path.getLength()
    const geometry = new T.TubeGeometry(path, Math.ceil(length * 2.4), radius, 12, false)
    const material = new T.ShaderMaterial({
      uniforms: { time, tint: { value: new T.Color(color) }, lengthUnits: { value: length } },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertexShader: `varying vec2 param;
        varying float shade;
        void main(){
          param=uv;
          shade=abs(normalize(normalMatrix*normal).z);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `uniform vec3 tint;
        uniform float lengthUnits;
        uniform float time;
        varying vec2 param;
        varying float shade;
        void main(){
          float progress=param.x*lengthUnits;
          float flow=fract(progress*.16-time*.92);
          float band=smoothstep(.64,.96,flow)*(1.-smoothstep(.96,1.,flow));
          float ring=step(.95,fract(progress*.25));
          vec3 color=tint*(.24+shade*.71)+vec3(.84)*band+.18*ring;
          gl_FragColor=vec4(color,.96);
          #include <colorspace_fragment>
        }`,
    })
    const tube = new T.Mesh(geometry, material)
    tube.renderOrder = 7
    group.add(tube)
  }
  function node(group: T.Group, p: Point, color: number) {
    const body = new T.Mesh(
      new T.SphereGeometry(0.83, 20, 12),
      new T.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true }),
    )
    body.position.set(...p)
    body.renderOrder = 8
    group.add(body)
    const ring = new T.Mesh(
      new T.TorusGeometry(1.26, 0.115, 6, 32),
      new T.MeshBasicMaterial({
        color: 0xf1ffff,
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
    )
    ring.position.set(...p)
    ring.rotation.x = -Math.PI / 2
    ring.renderOrder = 9
    group.add(ring)
  }

  const cold = 0x00caff
  run(
    water,
    [
      [-51, 0.6, 14],
      [-19, 0.6, 14],
      [-19, 0.6, 2],
      [20, 0.6, 2],
      [20, 0.6, -23],
      [36, 0.6, -23],
      [36, 0.6, -18],
    ],
    0.53,
    cold,
  )
  run(
    water,
    [
      [-35, 0.6, 14],
      [-35, 0.6, 9.8],
      [-35, 5, 9.8],
    ],
    0.39,
    cold,
  )
  run(
    water,
    [
      [0, 0.6, 2],
      [0, 0.6, -6.3],
      [0, 9, -6.3],
    ],
    0.38,
    cold,
  )
  run(
    water,
    [
      [20, 0.6, 2],
      [20, 0.6, 17],
      [8, 0.6, 17],
    ],
    0.36,
    0x10eaca,
  )
  run(
    water,
    [
      [20, 0.6, -5],
      [25.4, 0.6, -5],
      [25.4, 5, -5],
    ],
    0.36,
    cold,
  )
  for (const p of [
    [-35, 0.6, 14],
    [-19, 0.6, 14],
    [-19, 0.6, 2],
    [0, 0.6, 2],
    [20, 0.6, 2],
    [20, 0.6, -5],
    [20, 0.6, -23],
    [8, 0.6, 17],
  ] as Point[])
    node(water, p, cold)

  const gold = 0xffb429,
    green = 0x5cffba
  run(
    power,
    [
      [50, 0.85, 16],
      [20, 0.85, 16],
      [20, 0.85, 1],
      [1, 0.85, 1],
      [1, 0.85, -6.1],
      [1, 13, -6.1],
    ],
    0.34,
    gold,
  )
  run(
    power,
    [
      [1, 0.85, 1],
      [-20, 0.85, 1],
      [-20, 0.85, 13],
      [-36, 0.85, 13],
      [-36, 0.85, 9.95],
      [-36, 6, 9.95],
    ],
    0.34,
    gold,
  )
  run(
    power,
    [
      [36, 0.85, 16],
      [36, 0.85, 9],
      [36, 9, 9],
      [36, 9, -5],
    ],
    0.31,
    gold,
  )
  run(
    power,
    [
      [43, 10, 5],
      [43, 10, 9],
      [43, 0.8, 9],
      [43, 0.8, 14.4],
      [21.5, 0.8, 14.4],
      [21.5, 0.8, 2.5],
      [13, 0.8, 2.5],
      [13, 0.8, -6],
    ],
    0.27,
    green,
  )
  for (const p of [
    [36, 0.85, 16],
    [20, 0.85, 16],
    [20, 0.85, 1],
    [-20, 0.85, 13],
    [1, 0.85, 1],
    [43, 10, 5],
  ] as Point[])
    node(power, p, p[0] === 43 ? green : gold)
  for (const x of [46, 47.5, 49]) {
    const cabinet = new T.Mesh(
      new T.BoxGeometry(1.3, 2.3, 1.4),
      new T.MeshStandardMaterial({ color: 0xffcf72 }),
    )
    cabinet.position.set(x, 1.2, 16)
    power.add(cabinet)
  }

  const arrays: T.Group[] = []
  solarColors.forEach((color, i) => {
    const array = new T.Group()
    array.position.set(27.98 + i * 5.25, 9.87, -5)
    array.rotation.z = 0.292
    for (let j = -4; j <= 4; j++) {
      const cell = new T.Mesh(
        new T.BoxGeometry(3.95, 0.06, 2.34),
        new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.38 }),
      )
      cell.position.z = j * 2.45
      const frame = new T.LineSegments(
        new T.EdgesGeometry(cell.geometry),
        new T.LineBasicMaterial({ color }),
      )
      cell.add(frame)
      array.add(cell)
    }
    arrays.push(array)
    solar.add(array)
  })

  function select(layer: Layer, module: number) {
    for (const [key, group] of Object.entries(groups)) group.visible = layer === key
    arrays.forEach((arr, i) =>
      arr.children.forEach((cell) => {
        const mat = (cell as T.Mesh<T.BoxGeometry, T.MeshBasicMaterial>).material
        mat.opacity = module === i ? 0.72 : 0.23
      }),
    )
  }
  return {
    select,
    advance(dt: number) {
      time.value += dt
    },
  }
}
