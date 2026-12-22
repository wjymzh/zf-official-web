<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import Artwork from './Artwork.vue'

const scene = ref<HTMLDivElement>()
const paths = [
  'M716 449 Q815 98 1119 134',
  'M1119 134 Q1320 42 1516 326',
  'M878 306 Q1077 55 1323 371',
  'M966 480 Q1330 96 1600 254',
]
const traffic = Array.from({ length: 90 }, (_, i) => {
  const t = (i - 10) / 75
  return 640 + t * 1020 + ',' + (746 - 325 * t + 42 * Math.sin(t * 2 * Math.PI - 0.8))
}).join(' ')

function move(event: PointerEvent) {
  const el = scene.value
  if (!el || event.pointerType !== 'mouse') return
  const rect = el.parentElement!.getBoundingClientRect()
  if (rect.bottom < 0 || rect.top > innerHeight) return
  const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) - 0.5
  const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) - 0.5

  el.style.setProperty('--dx', (x * 26).toFixed(1) + 'px')
  el.style.setProperty('--dy', (y * 18).toFixed(1) + 'px')
}
onMounted(() => window.addEventListener('pointermove', move, { passive: true }))
onUnmounted(() => window.removeEventListener('pointermove', move))
</script>

<template>
  <div ref="scene" class="scene" aria-hidden="true">
    <div class="city-plane">
      <Artwork name="city" hero />
      <svg viewBox="0 0 1600 820" fill="none">
        <g v-for="(path, i) in paths" :key="path">
          <path :d="path" stroke="#64bfff" opacity=".45" stroke-width="1" />
          <path
            class="beam"
            :d="path"
            stroke="#a3faff"
            stroke-width="2.4"
            stroke-dasharray="56 900"
            :style="{ animationDelay: -i * 1.35 + 's' }"
          />
        </g>
        <g
          v-for="([x, y], i) in [
            [716, 449],
            [1119, 134],
            [1516, 326],
            [878, 306],
            [1323, 371],
            [966, 480],
          ]"
          :key="i"
          :transform="'translate(' + x + ',' + y + ')'"
        >
          <circle r="3.3" fill="#e3ffff" class="pin" />
          <circle r="9" stroke="#70dfff" class="pulse" :style="{ animationDelay: -i * 0.65 + 's' }" />
        </g>
        <polyline
          v-for="i in 5"
          :key="i"
          class="traffic"
          :points="traffic"
          :transform="'translate(0 ' + (i * 4 - 5) + ')'"
          :stroke="i < 3 ? '#e8ffff' : '#80bcff'"
          :style="{ animationDelay: -i * 0.63 + 's', animationDirection: i < 3 ? 'normal' : 'reverse' }"
        />
      </svg>
    </div>
    <div class="rays">
      <i
        v-for="i in 34"
        :key="i"
        :style="{
          left: 42 + ((i * 29) % 59) + '%',
          top: 31 + ((i * 37) % 58) + '%',
          animationDelay: -i * 0.71 + 's',
        }"
      />
    </div>
  </div>
</template>

<style scoped>
.city-plane,
.rays {
  position: absolute;
  inset: 0;
}
.city-plane,
.rays {
  transition: translate 0.75s ease-out;
  translate: var(--dx, 0px) var(--dy, 0px);
}
.city-plane {
  animation: drift 16s ease-in-out infinite alternate;
  transform-origin: 70% 55%;
}
.rays {
  translate: calc(var(--dx, 0px) * 2.3) calc(var(--dy, 0px) * 2.3);
}
.rays i {
  position: absolute;
  height: 8%;
  width: 1px;
  background: linear-gradient(#56bcffb0, transparent);
  animation: rise 5s linear infinite;
  opacity: 0;
}
.rays i:before {
  content: '';
  position: absolute;
  width: 3px;
  height: 3px;
  background: #bbf8ff;
  box-shadow: 0 0 10px 2px #268bff;
  left: -1px;
}
.traffic {
  animation: traffic 3s linear infinite;
  stroke-dasharray: 68 390 18 515;
  stroke-width: 2.5;
  filter: drop-shadow(0 0 5px #00cbff);
}
@keyframes traffic {
  to {
    stroke-dashoffset: -991;
  }
}
@keyframes rise {
  0% {
    opacity: 0;
  }
  25% {
    opacity: 0.85;
  }
  100% {
    opacity: 0;
    transform: translateY(-340%);
  }
}
@keyframes drift {
  from {
    scale: 1.025;
  }
  to {
    scale: 1.065;
  }
}
@media (prefers-reduced-motion: reduce) {
  .city-plane {
    translate: none;
  }
}
</style>
