<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import SceneMeter from './SceneMeter.vue'

const props = defineProps<{ id: 'school' | 'traffic' }>()
const school = props.id === 'school'
const labels = school ? ['教学楼', '图书馆', '运动场'] : ['平峰', '早高峰', '晚高峰']
const values = school
  ? [
      [
        ['开放教室', '48 间'],
        ['正在上课', '36 间'],
        ['教室使用率', '75%'],
      ],
      [
        ['阅览座位', '860 个'],
        ['剩余座位', '258 个'],
        ['座位使用率', '70%'],
      ],
      [
        ['开放时间', '06:00 – 22:00'],
        ['在场人数', '126 人'],
        ['场地状态', '开放中'],
      ],
    ]
  : [
      [
        ['西向均速', '52 km/h'],
        ['东向均速', '54 km/h'],
        ['主线状态', '双向畅通'],
      ],
      [
        ['西向均速', '12 km/h'],
        ['东向均速', '49 km/h'],
        ['主线状态', '西向拥堵'],
      ],
      [
        ['西向均速', '48 km/h'],
        ['东向均速', '15 km/h'],
        ['主线状态', '东向拥堵'],
      ],
    ]
const map = ref<HTMLCanvasElement>()
const index = ref(0)
const fallback = ref(false)
let district: ReturnType<typeof import('../scenes/district').mountDistrict> | undefined
onMounted(async () => {
  try {
    const { mountDistrict } = await import('../scenes/district')
    if (map.value) district = mountDistrict(map.value, school, index.value)
  } catch {
    fallback.value = true
  }
})
watch(index, (value) => district?.select(value))
onUnmounted(() => district?.dispose())
</script>

<template>
  <img
    v-if="fallback"
    :src="'/images/' + id + '-' + index + '.webp'"
    :alt="labels[index] + '三维场景'"
  />
  <canvas v-else ref="map" :aria-label="school ? '校园空间使用情况' : '高架道路交通运行情况'"></canvas>
  <div class="switcher">
    <button v-for="(label, i) in labels" :key="label" :aria-pressed="i === index" @click="index = i">
      {{ label }}
    </button>
  </div>
  <SceneMeter :readings="values[index]" />
</template>

<style scoped>
canvas,
img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  mask-image:linear-gradient(to bottom,#000a,#000 17%,#000 72%,#0009);
}
.switcher {
  position: absolute;
  top: 4%;
  left: 3%;
  display: flex;
  gap: 4px;
  border-radius: 8px;
  padding: 4px;
  background: #061323ee;
  border: 1px solid #b5d5fe38;
}
button {
  padding: 7px clamp(12px, 2.7cqw, 23px);
  font-size: clamp(12px, 2.2cqw, 14px);
  color: #d7e4f4;
  border-radius: 5px;
}
button:hover {
  background: #29446a;
}
button[aria-pressed='true'] {
  background: #2161b6;
  color: white;
}
</style>
