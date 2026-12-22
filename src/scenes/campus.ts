import * as T from 'three'
import { utilities, type Layer } from './utilities'
import { viewer } from './viewer'
import { buildings, buildPark, traffic } from './parkModel'

export function mountCampus(canvas: HTMLCanvasElement, pins: HTMLElement[], selected: number) {
  const { scene, renderer, invalidate, dispose } = viewer(canvas, draw)
  const camera = new T.PerspectiveCamera(32, 1, 1, 550)
  scene.background = new T.Color('#101e36')
  const mist = new T.Fog('#10223f', 174, 278)
  scene.fog = mist
  scene.add(new T.HemisphereLight(0xbedfff, 0x6080ab, 1.2))
  const sun = new T.DirectionalLight(0xc0dcff, 2.05)
  sun.position.set(-63, 89, 34)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -64, right: 64, bottom: -65, top: 65, near: 1, far: 240 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.048
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  scene.add(sun)
  buildPark(scene)
  const advance = traffic(scene)
  const overlay = utilities(scene)
  let mode: Layer = 'building'

  const band = new T.Mesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({
      color: 0xff872b,
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
    }),
  )
  band.add(
    new T.LineSegments(new T.EdgesGeometry(band.geometry), new T.LineBasicMaterial({ color: 0xffdc97 })),
  )
  scene.add(band)
  const center = new T.Vector3(),
    destination = new T.Vector3(),
    screen = new T.Vector3()
  let close = false,
    zoom = 0,
    yaw = 0.36,
    heading = yaw

  function select(index: number, focus = false, layer: Layer = 'building', module = 0) {
    mode = layer
    overlay.select(mode, module)
    band.visible = mode === 'building'
    const { x, z, w, d, floor } = buildings[index]
    const step = index === 2 ? 4.35 : 3.25
    band.scale.set(w + 1.2, step - 0.18, d + 1.7)
    band.position.set(x, step * (floor - 0.5), z)
    close = focus
    destination.set(focus ? x : x * 0.1, focus ? band.position.y + 2 : 5, focus ? z + d * 0.24 : 1)
    heading = (focus ? 0.52 : 0.33) + index * 0.052
    if (mode !== 'building') {
      close = mode === 'solar'
      heading = mode === 'solar' ? 0.31 : 0.12
      if (mode === 'solar') destination.set(36, 9, 1.5)
      else destination.set(0, 3, 1)
    }
    invalidate()
  }

  let pitch = 0.63
  select(selected)
  center.copy(destination)
  function draw(dt: number, reduced: boolean) {
    const speed = reduced ? 1 : 1 - Math.exp(-dt * 5.5)
    center.lerp(destination, speed)
    yaw = T.MathUtils.lerp(yaw, heading, speed)
    zoom = T.MathUtils.lerp(zoom, close ? 1 : 0, speed)
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    const width = T.MathUtils.lerp(122, mode === 'solar' ? 61 : 55, zoom)
    const depth = Math.max(135 - zoom * 64, width / (0.5735 * Math.max(0.84, camera.aspect)))
    mist.near = depth + 13
    mist.far = depth + 106
    const targetPitch = mode === 'solar' ? 1.08 : mode === 'building' ? 0.63 - zoom * 0.21 : 1.03
    pitch = T.MathUtils.lerp(pitch, targetPitch, speed)
    overlay.advance(reduced ? 0 : dt)
    advance(reduced ? 0 : dt)
    camera.position
      .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      .multiplyScalar(depth)
      .add(center)
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
    buildings.forEach(({ x, z, d, floor }, i) => {
      screen.set(x, (floor - 0.5) * (i === 2 ? 4.35 : 3.25), z + d / 2 + 1).project(camera)
      pins[i].style.left = (screen.x + 1) * 50 + '%'
      pins[i].style.top = (1 - screen.y) * 50 + '%'
    })
    return !reduced
  }
  function turn(delta: number) {
    heading = T.MathUtils.clamp(heading + delta, -0.52, 0.86)
    invalidate()
  }
  return { select, turn, dispose }
}
