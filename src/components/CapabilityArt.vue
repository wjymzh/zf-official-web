<script setup lang="ts">
import { computed } from 'vue'
import ParticleGlobe from './ParticleGlobe.vue'

const props = defineProps<{ id: string }>()

// Draw elevation profiles from back to front so each ridge hides the lines behind it.
function terrain(x: number, y: number) {
  const mound = (a: number, b: number, w: number) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / w)
  const h =
    114 * mound(18, 21, 100) + 50 * mound(12, 9, 28) + 66 * mound(31, 12, 64) + 36 * mound(28, 32, 40)
  return [320 + (x - y) * 6, 85 + (x + y) * 3.2 - h]
}
const grid = computed(() =>
  props.id !== 'city'
    ? []
    : Array.from({ length: 81 }, (_, i) => {
        const k = i / 2
        const row = Array.from({ length: 81 }, (_, j) => terrain(j / 2, k))
        return { line: row.join(' '), fill: [...row, [row[80][0], 420], [row[0][0], 420]].join(' ') }
      }),
)
</script>

<template>
  <ParticleGlobe v-if="id === 'ai'" class="particle" />
  <svg v-else-if="id === 'city'" viewBox="0 0 640 420" class="diagram" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="height" x1="0" y1="80" x2="0" y2="345" gradientUnits="userSpaceOnUse">
        <stop stop-color="#80f7ff" />
        <stop offset=".45" stop-color="#2daeff" />
        <stop offset="1" stop-color="#634aff" />
      </linearGradient>
      <clipPath id="surface"><path d="M80 213 320 20 560 213 320 341Z" /></clipPath>
    </defs>
    <path
      v-for="i in 3"
      :key="i"
      :transform="'translate(0 ' + i * 10 + ')'"
      d="M80 213 320 85 560 213 320 341Z"
      stroke="#4f90f9"
      opacity=".44"
    />
    <g clip-path="url(#surface)">
      <g v-for="(row, i) in grid" :key="i">
        <polygon :points="row.fill" fill="#071429" />
        <polyline :points="row.line" stroke="url(#height)" :stroke-width="i % 5 === 0 ? 1.4 : 0.7" />
      </g>
      <path d="M40 100 501 355" stroke="#70ebff" class="scan" stroke-width="2" />
    </g>
    <g v-for="([x, y], i) in [terrain(18, 21), terrain(31, 12), terrain(8, 28)]" :key="i">
      <path :d="'M' + x + ' ' + y + 'v-43'" stroke="#90e3ff" />
      <circle :cx="x" :cy="y - 43" r="4" fill="#9defff" />
      <circle
        :cx="x"
        :cy="y - 43"
        r="11"
        stroke="#9defff"
        class="pulse"
        :style="{ animationDelay: -i + 's' }"
      />
    </g>
  </svg>
  <svg v-else class="diagram" viewBox="0 0 640 420" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="shell" x2="1" y2=".15">
        <stop stop-color="#185aff" />
        <stop offset=".5" stop-color="#3ad7ff" />
        <stop offset="1" stop-color="#1a459a" />
      </linearGradient>
      <path id="blade" d="M42 0 Q80 -50 157 -23 L156 8 Q97 -1 42 12Z" />
      <g id="impeller">
        <circle r="159" fill="#0c2244" stroke="#42b4ff" stroke-width="3" />
        <use
          v-for="i in 28"
          :key="i"
          href="#blade"
          :transform="'rotate(' + (360 * i) / 28 + ')'"
          stroke="#aff4ff"
          fill="url(#shell)"
        />
        <circle r="47" fill="url(#shell)" stroke="#bff5ff" />
        <circle r="26" fill="#04102b" stroke="#2abdfc" stroke-width="4" />
      </g>
      <clipPath id="cut"><rect class="cut" width="430" height="420" /></clipPath>
    </defs>
    <g transform="translate(320 204) rotate(-29)">
      <circle r="179" stroke="#5184b9" stroke-dasharray="2 7" />
      <path d="M-256 0H256M0 -192V192" stroke="#649fde" opacity=".5" />
      <g transform="scale(1 .82)">
        <g class="wheel">
          <circle v-for="i in 13" :key="i" :r="i * 12" stroke="#5487dd" opacity=".45" />
          <use
            v-for="i in 28"
            :key="i"
            href="#blade"
            :transform="'rotate(' + (360 * i) / 28 + ')'"
            stroke="#5aafff"
          />
        </g>
      </g>
    </g>
    <g clip-path="url(#cut)">
      <g transform="translate(320 204) rotate(-29) scale(1 .82)">
        <use class="wheel" href="#impeller" />
      </g>
    </g>
    <path class="cut" d="M430 43V361" stroke="#99eeff" stroke-width="2" />
  </svg>
</template>

<style scoped>
.diagram,
.particle {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 100%;
  height: 100%;
}
.particle {
  width: auto;
  height: 95%;
}
.scan {
  filter: drop-shadow(0 0 7px #00cfff);
  animation: pass 5s ease-in-out infinite;
}
.wheel {
  animation: spin 36s linear infinite;
}
.cut {
  animation: slice 8s ease-in-out infinite alternate;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes slice {
  from {
    transform: translateX(-235px);
  }
  to {
    transform: translateX(30px);
  }
}
@keyframes pass {
  from {
    transform: translateX(-240px);
  }
  to {
    transform: translateX(350px);
  }
}
</style>
