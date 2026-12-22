<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const canvas = ref<HTMLCanvasElement>()
let dispose: () => void

onMounted(() => {
  const el = canvas.value!
  const ctx = el.getContext('2d')
  if (!ctx) return

  const points: number[][] = []
  // Distribute points evenly across the surface, then rotate in 3D.
  for (let i = 0; i < 11500; i++) {
    const y = 1 - (2 * i + 1) / 11500
    const angle = i * Math.PI * (3 - Math.sqrt(5))
    const radius = Math.sqrt(1 - y * y)
    points.push([radius * Math.cos(angle), y, radius * Math.sin(angle), Math.sin(6 * angle) * radius])
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const palette = Array.from({length: 32}, (_,i) => 'hsl(' + (185+i*2.4) + ' 100% 68%)')
  let frame = 0
  let last = -Infinity
  let visible = false
  function draw(now: number) {
    if (!ctx || !visible) return
    if (!motion.matches) frame = requestAnimationFrame(draw)
    if (now - last < 32) return
    last = now
    const t = motion.matches ? 0 : now / 1000
    const sin = Math.sin(t*.32), cos = Math.cos(t*.32)
    ctx.clearRect(0,0,1000,1000)
    ctx.globalCompositeOperation = 'lighter'
    for (const [x,y,z,wave] of points) {
      const radius = 356 + 33 * wave + 42 * Math.sin(y*9 + t*1.7 + wave*2)
      const depth = z*cos - x*sin
      const scale = radius / (1 - depth*.21)
      const u = (x*cos + z*sin)*scale, v = y*scale
      ctx.fillStyle = palette[Math.floor(15.5 + 15*y)]
      ctx.globalAlpha = .52 + .41*depth
      const size = 3.3 + depth*1.7
      ctx.fillRect(500 + u*.86 + v*.51,500 + v*.86 - u*.51,size,size)
    }
  }

  function restart() {
    cancelAnimationFrame(frame)
    last = -Infinity
    draw(performance.now())
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  })
  visible = true
  draw(0)
  observer.observe(el)
  motion.addEventListener('change',restart)
  dispose = () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    motion.removeEventListener('change',restart)
  }
})
onUnmounted(() => dispose?.())
</script>

<template>
  <canvas ref="canvas" width="1000" height="1000" aria-hidden="true"></canvas>
</template>

<style scoped>
canvas { width:100%; aspect-ratio:1; background:radial-gradient(circle,#0b1639 12%,#2144a340 44%,transparent 68%); filter:drop-shadow(0 0 12px #1e74ff66) }
</style>
