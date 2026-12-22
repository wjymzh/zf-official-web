import * as THREE from 'three'

// Each preview only renders while visible and while something is changing.
export function viewer(canvas: HTMLCanvasElement, draw: (dt: number, reduced: boolean) => boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new THREE.Scene()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let active = false
  let frame = 0
  let previous = 0

  function invalidate() {
    if (active && !frame) frame = requestAnimationFrame(tick)
  }
  function tick(time: number) {
    frame = 0
    if (!active) return
    if (time - previous < 30) return invalidate()
    const dt = Math.min(0.06, (time - previous) / 1000)
    previous = time
    if (draw(dt, motion.matches)) invalidate()
  }

  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    invalidate()
  })
  const viewport = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    invalidate()
  })
  viewport.observe(canvas)
  resize.observe(canvas)
  motion.addEventListener('change', invalidate)

  function dispose() {
    active = false
    viewport.disconnect()
    resize.disconnect()
    motion.removeEventListener('change', invalidate)
    cancelAnimationFrame(frame)
    const resources = new Set<{ dispose: () => void }>()
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh || obj instanceof THREE.Line)) return
      if (obj instanceof THREE.InstancedMesh) resources.add(obj)
      resources.add(obj.geometry)
      for (const mat of [obj.material].flat()) {
        resources.add(mat)
        for (const prop of Object.values(mat)) if (prop instanceof THREE.Texture) resources.add(prop)
      }
    })
    resources.forEach((resource) => resource.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
  }

  return { scene, renderer, invalidate, dispose }
}
