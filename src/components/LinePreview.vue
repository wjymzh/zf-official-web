<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const surface = ref<HTMLCanvasElement>()
const failed = ref(false)
const ready = ref(false)
const count = ref(0)
const step = ref(0)
const rate = ref(1)
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(reducedMotion.matches)
const running = ref(!reduced.value)
const phases = ['机械臂取料', '装配与质检', '工位输送']
let line: ReturnType<typeof import('../scenes/production').mountProduction> | undefined
function motion() {
  reduced.value = reducedMotion.matches
  running.value = !reduced.value
}
onMounted(async () => {
  reducedMotion.addEventListener('change', motion)
  try {
    const { mountProduction } = await import('../scenes/production')
    if (!surface.value) return
    line = mountProduction(surface.value, (n, s) => {
      count.value = n
      step.value = s
    })
    line.setPlayback(running.value, rate.value)
    ready.value = true
  } catch {
    failed.value = true
  }
})
watch([running, rate], () => line?.setPlayback(running.value, rate.value))
onUnmounted(() => {
  line?.dispose()
  reducedMotion.removeEventListener('change', motion)
})
</script>

<template>
  <div class="production">
    <img v-if="failed" src="/images/production.webp" alt="电机装配线、机器人与检测工位" />
    <canvas v-else ref="surface" aria-label="电机生产线三维动画"></canvas>
    <div class="title"><span></span>电机装配线 <small>LINE 01</small></div>
    <div class="dock" v-if="ready">
      <div class="status">
        <strong>{{ running || reduced ? phases[step] : '已暂停' }}</strong>
        <span>本次下线 {{ count }} 件</span>
      </div>
      <button
        v-if="!reduced"
        aria-label="切换播放速度"
        @click="rate = rate === 1 ? 2 : rate === 2 ? 0.5 : 1"
      >
        {{ rate }}×
      </button>
      <button v-if="!reduced" class="play" @click="running = !running">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          <path :d="running ? 'M2 1h3v12H2zM9 1h3v12H9z' : 'M2 1L13 7 2 13Z'" />
        </svg>
        {{ running ? '暂停' : '继续' }}
      </button>
      <button v-else @click="line?.step()">下一步</button>
    </div>
  </div>
</template>

<style scoped>
.production,
canvas,
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.production {
  background: #0a1423;
}
img {
  object-fit: contain;
}
.production:after {
  content: '';
  pointer-events: none;
  position: absolute;
  inset: 0;
  background: linear-gradient(#04101fd9, transparent 21%, transparent 73%, #040c1ca6);
}
.title,
.dock {
  position: absolute;
  left: 3%;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
}
.title {
  top: 5%;
  font-weight: 550;
  font-size: 14px;
}
.title span {
  height: 7px;
  width: 7px;
  border-radius: 50%;
  background: #60e7c9;
  box-shadow: 0 0 12px #13efbf;
}
.title small {
  color: #afbfd2;
  letter-spacing: 0.12em;
  font-size: 10px;
}
.dock {
  bottom: 4%;
  right: 3%;
  background: #071321e8;
  border: 1px solid #ffffff32;
  padding: 10px 14px;
  border-radius: 8px;
  backdrop-filter: blur(8px);
}
.status {
  display: flex;
  flex-direction: column;
  margin-right: auto;
  gap: 3px;
}
.status strong {
  font-size: 14px;
  font-weight: 500;
}
.status span {
  color: #9db4cb;
  font-size: 12px;
}
button {
  background: #223854;
  color: #e3f3ff;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 13px;
  font-size: 13px;
  border-radius: 5px;
}
.play {
  background: #2361b2;
}
button:hover {
  background: #377acb;
}
@container (max-width:400px) {
  .dock {
    padding: 8px;
    gap: 6px;
  }
  button {
    padding: 8px 10px;
  }
}
</style>
