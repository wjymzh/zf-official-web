import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { viewer } from './viewer'

const tau = Math.PI * 2
const smooth = T.MathUtils.smoothstep

export function mountMotor(canvas: HTMLCanvasElement, progress: number) {
  let phase = progress
  const { scene, renderer, invalidate, dispose } = viewer(canvas, draw)
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  const studio = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(studio, 0.015)
  scene.environment = env.texture
  studio.dispose()
  pmrem.dispose()
  const sun = new T.DirectionalLight(0xf2f8ff, 2.3)
  sun.position.set(4, 6, 3)
  const rim = new T.DirectionalLight(0x94ccff, 3)
  rim.position.set(-2, 4, -5)
  const housing = new T.Group(),
    fan = new T.Group(),
    rotor = new T.Group(),
    cover = new T.Group()
  scene.add(housing, fan, rotor, cover, sun, rim)

  function metal(color: number, roughness = 0.29, metalness = 0.86) {
    return new T.MeshStandardMaterial({ color, roughness, metalness })
  }
  const paint = metal(0x0d528f, 0.32, 0.56),
    rimBlue = metal(0x196fc2, 0.27, 0.62)
  const steel = metal(0xd4e0ea, 0.23),
    iron = metal(0x5b7189),
    dark = metal(0x223040, 0.48, 0.6)
  const copper = metal(0xe28c46, 0.28, 0.72)
  // Revolve an annular cross-section around the shaft. The bore is empty geometry.
  function sleeve(
    part: T.Group,
    start: number,
    end: number,
    radius: number,
    bore: number,
    mat: T.Material,
    bevel = 0.012,
  ) {
    const b = Math.min(bevel, (end - start) / 3, (radius - bore) / 3)
    const profile = [
      [bore, start],
      [radius - b, start],
      [radius, start + b],
      [radius, end - b],
      [radius - b, end],
      [bore, end],
      [bore, start],
    ].map(([r, x]) => new T.Vector2(r, x))
    const mesh = new T.Mesh(new T.LatheGeometry(profile, 80), mat)
    mesh.rotation.z = -Math.PI / 2
    part.add(mesh)
  }

  function repeat(
    part: T.Group,
    count: number,
    radius: number,
    x: number,
    geometry: T.BufferGeometry,
    mat: T.Material,
  ) {
    const instances = new T.InstancedMesh(geometry, mat, count)
    const pivot = new T.Object3D()
    for (let i = 0; i < count; i++) {
      const angle = (i * tau) / count
      pivot.position.set(x, radius * Math.cos(angle), radius * Math.sin(angle))
      pivot.rotation.x = angle
      pivot.updateMatrix()
      instances.setMatrixAt(i, pivot.matrix)
    }
    part.add(instances)
  }
  function bolts(group: T.Group, x: number, radius: number, count: number) {
    repeat(
      group,
      count,
      radius,
      x,
      new T.CylinderGeometry(0.065, 0.065, 0.062, 6).rotateZ(Math.PI / 2),
      steel,
    )
    repeat(
      group,
      count,
      radius,
      x + 0.032,
      new T.CylinderGeometry(0.029, 0.029, 0.003, 6).rotateZ(Math.PI / 2),
      dark,
    )
  }

  // The stator leaves a 1.0 radius bore for the .89 rotor and its .18 shaft.
  sleeve(housing, -1.55, 1.55, 1.37, 1.17, paint)
  sleeve(housing, -1.55, 1.55, 1.17, 1, iron)
  sleeve(housing, -1.75, -1.55, 1.51, 0.23, paint)
  sleeve(housing, 1.4, 1.55, 1.53, 1.37, rimBlue)
  sleeve(housing, 1.55, 1.58, 1.53, 1.22, steel)
  repeat(housing, 52, 1.445, -0.06, new T.BoxGeometry(2.89, 0.15, 0.047), paint)
  repeat(housing, 54, 1.087, 1.548, new T.BoxGeometry(0.058, 0.155, 0.088), copper)
  repeat(
    housing,
    12,
    1.405,
    1.581,
    new T.CylinderGeometry(0.052, 0.052, 0.005, 16).rotateZ(Math.PI / 2),
    dark,
  )

  sleeve(fan, -2.12, -1.75, 0.395, 0.2, iron)
  sleeve(fan, -2.1, -1.79, 1.32, 1.265, dark)
  const blade = new T.BoxGeometry(0.21, 0.87, 0.053).rotateY(0.4)
  repeat(fan, 14, 0.83, -1.95, blade, iron)

  sleeve(rotor, -2.19, 2.91, 0.18, 0, steel)
  sleeve(rotor, -1.32, 1.32, 0.84, 0.18, iron)
  repeat(rotor, 44, 0.856, 0, new T.BoxGeometry(2.35, 0.04, 0.067), steel)
  for (const side of [-1, 1]) {
    const x = side * 1.25
    sleeve(rotor, x - 0.075, x + 0.075, 0.89, 0.84, copper)
    sleeve(rotor, x - 0.15, x + 0.15, 0.42, 0.18, steel)
    sleeve(rotor, x - 0.24, x + 0.24, 0.33, 0.18, iron)
  }
  bolts(rotor, 1.35, 0.67, 10)

  // A hollow end bell slides over the shaft before the rotor exits.
  sleeve(cover, 1.58, 1.72, 1.53, 0.24, rimBlue)
  sleeve(cover, 1.72, 1.97, 1.275, 0.24, paint)
  sleeve(cover, 1.97, 2.09, 0.62, 0.22, steel)
  sleeve(cover, 2.09, 2.12, 0.462, 0.21, dark)
  sleeve(cover, 2.12, 2.16, 0.35, 0.2, steel)
  repeat(cover, 16, 0.94, 2.018, new T.BoxGeometry(0.093, 0.63, 0.064), rimBlue)
  bolts(cover, 1.751, 1.405, 12)

  function draw() {
    const release = smooth(phase, 0, 0.38)
    const withdraw = smooth(phase, 0.3, 1)
    fan.position.x = -1.95 * release
    rotor.position.x = 4.65 * withdraw
    cover.position.x = rotor.position.x + 2.52 * release

    const center =
      (fan.position.x - 2.12 + Math.max(2.91 + rotor.position.x, 2.16 + cover.position.x)) / 2
    const span = 7.9 + 2.55 * release + 4.75 * withdraw
    const half = span / 2
    const height = (half * canvas.clientHeight) / Math.max(1, canvas.clientWidth)
    camera.left = -half
    camera.right = half
    camera.top = height
    camera.bottom = -height
    camera.position.set(center + 9, 7.4, 17)
    camera.lookAt(center, 0, 0)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    return false
  }
  return {
    update(value: number) {
      phase = value
      invalidate()
    },
    dispose() {
      env.dispose()
      dispose()
    },
  }
}
