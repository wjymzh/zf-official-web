<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import type { SolutionId } from '../content'
import type { Layer } from '../scenes/utilities'
import LinePreview from './LinePreview.vue'
import DistrictPreview from './DistrictPreview.vue'
import Motor from './Motor.vue'
import CampusPreview from './CampusPreview.vue'
import KnowledgeChat from './KnowledgeChat.vue'

defineProps<{ id: SolutionId }>()
const layer = ref<Layer>('building')
const layers = { building: '楼宇告警', water: '给水管网', power: '供电回路', solar: '光伏监测' } as const
const showMotor = ref(false)
const progress = ref(100)
const fallback = ref(false)
let frame = 0
const closing = ref(false)
function stop() {
  cancelAnimationFrame(frame)
  frame = 0
  closing.value = false
}
function toggle() {
  const end = closing.value || progress.value === 0 ? 100 : 0
  stop()
  const start = progress.value
  const time = performance.now()
  closing.value = end === 0
  function animate(now: number) {
    const delta = (now - time) / 21
    progress.value = end ? Math.min(start + delta, 100) : Math.max(start - delta, 0)
    if (progress.value !== end) frame = requestAnimationFrame(animate)
    else stop()
  }
  if (fallback.value || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    progress.value = end
    stop()
  } else frame = requestAnimationFrame(animate)
}
function showLine() {
  stop()
  showMotor.value = false
}
onUnmounted(stop)
</script>

<template>
  <div class="experience min-w-0">
    <div class="modes" v-if="id === 'city'">
      <button
        v-for="(title, key) in layers"
        :key="key"
        :aria-pressed="layer === key"
        @click="layer = key"
      >
        {{ title }}
      </button>
    </div>
    <div class="modes" v-else-if="id === 'space'">
      <button :aria-pressed="!showMotor" @click="showLine">生产流水线</button>
      <button :aria-pressed="showMotor" @click="showMotor = true">电机拆解</button>
    </div>
    <figure class="preview" :class="id">
      <LinePreview v-if="id === 'space' && !showMotor" />
      <template v-else-if="id === 'space'">
        <figcaption>电机结构 · 交互演示</figcaption>
        <Motor :progress="progress / 100" @fallback="fallback = true" />
        <div class="scrubber">
          <input
            v-if="!fallback"
            type="range"
            aria-label="电机拆解进度"
            v-model.number="progress"
            min="0"
            max="100"
            @pointerdown="stop"
            @input="stop"
          />
          <button class="demo-btn" @click="toggle">
            {{ progress > 0 && !closing ? '组装电机' : '拆解电机' }}
          </button>
        </div>
      </template>
      <CampusPreview v-else-if="id === 'city'" :layer="layer" />
      <DistrictPreview v-else-if="id === 'traffic' || id === 'school'" :id="id" />
      <KnowledgeChat v-else />
    </figure>
    <p v-if="id !== 'ai'" class="mt-2.5 text-xs text-slate-400">场景与数据均为演示</p>
  </div>
</template>

<style scoped>
.preview {
  position: relative;
  display: grid;
  align-items: center;
  aspect-ratio: 1.45;
  min-height: 315px;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--edge);
  border-radius: 12px;
  background: #091420;
  isolation: isolate;
  container-type: inline-size;
}
.modes {
  display: flex;
  gap: 4px;
  width: max-content;
  max-width: 100%;
  margin-bottom: 13px;
  padding: 4px;
  background: #0e1a2b;
  border: 1px solid var(--edge);
  border-radius: 8px;
}
.modes button {
  color: #adbed3;
  border-radius: 5px;
  padding: 7px clamp(12px, 1.45vw, 20px);
  font-size: 14px;
  white-space: nowrap;
}
.modes button:hover {
  color: #fff;
}
.modes button[aria-pressed='true'] {
  background: #214e87;
  color: #fff;
  box-shadow: inset 0 0 0 1px #69abff60;
}
@media (max-width: 600px) {
  .modes {
    width: 100%;
  }
  .modes button {
    font-size: 13px;
    padding: 7px 0;
    flex: 1;
  }
}
.preview:not(.ai) {
  aspect-ratio: 1.55;
  min-height: 385px;
  border-radius: 8px;
}
.preview.ai {
  aspect-ratio: 1.3;
  min-height: 432px;
}
.preview.space {
  background: radial-gradient(ellipse at 52% 50%, #16335299, transparent 78%), #091420;
}
.space:before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(#7da7d811 1px, transparent 1px),
    linear-gradient(90deg, #7da7d811 1px, transparent 1px);
  background-size: 28px 28px;
  z-index: -1;
}
.space .motor {
  width: 96%;
  margin: 0 auto 4%;
}
figcaption,
.scrubber {
  position: absolute;
  font-size: clamp(12px, 2.35cqw, 14px);
  letter-spacing: 0.04em;
  z-index: 2;
}
figcaption {
  top: 4%;
  left: 4%;
  color: #afc2d6;
}
.scrubber {
  left: 4%;
  right: 4%;
  bottom: 4%;
  display: flex;
  gap: 6%;
  align-items: center;
}
.scrubber input {
  flex: 1;
  min-width: 0;
  accent-color: #75c3ff;
  cursor: ew-resize;
  height: 24px;
}
.demo-btn {
  margin-left: auto;
  border: 1px solid #5884ad;
  border-radius: 5px;
  padding: 7px 13px;
  background: #081425ee;
  color: #c5e6ff;
}
.demo-btn:hover {
  background: #164471;
}
</style>
